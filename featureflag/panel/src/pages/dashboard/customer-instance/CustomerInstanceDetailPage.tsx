import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gql, useQuery, useMutation } from '@apollo/client';

import { Box, Tab, Tabs, Typography, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import LimitPage from '../Limit/LimitPage';
import StagesPage from './stage/StagesPage';
import Releases from './releases/RealesesTable';
import LicencePage from '../Licence/LicencePage';
import { FeatureFlagsTable } from './FeatureFlagsTable';
import { GET_CUSTOMER_INSTANCES } from 'src/layouts/config-nav-dashboard';

const GET_CUSTOMER_INSTANCES_BY_ID = gql`
  query CustomerInstance($customerInstanceId: Int!) {
    customerInstance(id: $customerInstanceId) {
      id
      name
      customerInstancesStages {
        nodes {
          id
          name
        }
      }
      app {
        name
        id
        featureFlagsByAppId {
          nodes {
            key
            name
            id
          }
        }
      }
    }
  }
`;

const DELETE_CUSTOMER_INSTANCE = gql`
  mutation DeleteCustomerInstance($input: DeleteCustomerInstanceInput!) {
    deleteCustomerInstance(input: $input) {
      clientMutationId
    }
  }
`;

const TABS = [
  { name: "Feature Flags", index: "0" },
  { name: "Licence Keys", index: "1" },
  { name: "Stages", index: "2" },
  { name: "Licence limitations", index: "3" },
  { name: "Releases", index: "4" }
];

export default function ProjectDetailPage() {
  const { instanceId } = useParams();
  const navigate = useNavigate();
  const { data, loading, error,refetch } = useQuery(GET_CUSTOMER_INSTANCES_BY_ID, {
    variables: { customerInstanceId: Number(instanceId) }
  });

  const [deleteCustomerInstance] = useMutation(DELETE_CUSTOMER_INSTANCE, {
    onCompleted: () => {
      navigate('/dashboard'); // Redirect after deletion
    },
    onError: (err) => {
      console.error("Error deleting customer instance:", err);
    }, update: (cache, { data: { deleteCustomerInstance } }) => {
      // Read the existing cache for GET_CUSTOMER_INSTANCES
      const existingData = cache.readQuery({ query: GET_CUSTOMER_INSTANCES }) as any;

      if (existingData) {
        // Filter out the deleted customer instance
        const updatedCustomerInstances = existingData?.customerInstances?.nodes?.filter(
          (instance: any) => instance.id !== Number(instanceId)
        );
  
        // Write the updated data back to the cache
        cache.writeQuery({
          query: GET_CUSTOMER_INSTANCES,
          variables: { customerInstanceId: Number(instanceId) },
          data: {
            customerInstances: {
              ...existingData?.customerInstances,
              nodes: updatedCustomerInstances,
            },
          },
        });
      }
    },
  });

  const [selectedTab, setSelectedTab] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  const { customerInstance } = data;

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleDelete = () => {
    deleteCustomerInstance({
      variables: {
        input: {
          id: Number(instanceId)
        }
      }
    });
    setOpenDialog(false);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {customerInstance.name}
      </Typography>

      {/* Delete Button */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
      
      <Button
        variant="contained"
        color="error"
        onClick={() => setOpenDialog(true)}
        sx={{ mb: 3 }}
      >
        Delete Customer Instance
      </Button>
      </Box>

      {/* Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
      >
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this customer instance? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Tabs */}
      <Tabs value={selectedTab} onChange={handleTabChange} sx={{ mb: 3 }}>
        {TABS.map((tab, i) => (
          <Tab key={`tabindex-${i}`} label={tab.name} />
        ))}
      </Tabs>

      {/* Tab Content */}
      {selectedTab === 0 && (
        <FeatureFlagsTable
          flags={customerInstance.app.featureFlagsByAppId.nodes}
          stages={customerInstance.customerInstancesStages.nodes}
        />
      )}
      {selectedTab === 1 && <LicencePage  />}
      {selectedTab === 2 && <StagesPage stages={customerInstance.customerInstancesStages.nodes} refetch={refetch} />}
      {selectedTab === 3 && <LimitPage />}
      {selectedTab === 4 && <Releases  />}
    </Box>
  );
}
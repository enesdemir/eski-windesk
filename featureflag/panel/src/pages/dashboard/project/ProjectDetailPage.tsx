import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gql, useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

import {
  Box, Table,
  Paper,
  Button,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Typography, Tab, Tabs,
  TableContainer,
  TextField
} from '@mui/material';
import { AddFeatureFlagModal } from './AddFeatureFlagModal';
import { VersionsTable } from './Versions';
import { GET_APPLICATIONS } from 'src/layouts/config-nav-dashboard';


const GET_APPS = gql`
 query Application($applicationId: Int!) {
  application(id: $applicationId) {
    id
    name
    nodeId
    cicdPayload
    featureFlagsByAppId {
      nodes {
        name
        id
        key
        description
      }
    }
  }
}
`;

const DELETE_APPLICATION = gql`
  mutation Mutation($input: DeleteApplicationInput!) {
    deleteApplication(input: $input) {
      clientMutationId
    }
  }
`;

const UPDATE_APPLICATION = gql`
  mutation ApplicationEdge($input: UpdateApplicationInput!) {
    updateApplication(input: $input) {
      applicationEdge {
        node {
          cicdPayload
        }
      }
    }
  }
`;

const TABS = [
  { name: "Feature Flags", index: "0" },
  { name: "Versions", index: "1" },
  { name: "CI/CD Payload", index: "2" },
]
export const DELETE_FEATURE_FLAG = gql`
  mutation DeleteFeatureFlag($input: DeleteFeatureFlagInput!) {
    deleteFeatureFlag(input: $input) {
      clientMutationId
    }
  }
`;

export function FlagsTable({
  flags,
  refetch
}: {
  flags: any[],
  refetch: () => void
}) {

  const { appId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFlagId, setSelectedFlagId] = useState<number | null>(null);


  const openModal = () => setIsModalOpen(true);
  const closeModal = () => { setIsModalOpen(false); refetch() };

  const [deleteFeatureFlag] = useMutation(DELETE_FEATURE_FLAG, {
    onCompleted: () => {
      refetch(); // Refetch the flags after deletion
      setIsDialogOpen(false);
    },
    onError: (err) => {
      console.error('Error deleting feature flag:', err);
    },
  });
  const openDialog = (flagId: number) => {
    setSelectedFlagId(flagId);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedFlagId(null);
  };

  const handleDelete = () => {
    if (selectedFlagId) {
      deleteFeatureFlag({
        variables: {
          input: {
            id: selectedFlagId,
          },
        },
      });
    }
  };

  return (
    <Box>
      <AddFeatureFlagModal
        open={isModalOpen}
        onClose={closeModal}
        appId={appId}
      />
      <Button
        variant="contained"
        color="primary"
        onClick={openModal}
        sx={{ mb: 2 }}
      // disabled={flagsLoading} // Flags yükleniyorsa düğmeyi devre dışı bırak
      >
        Create new flag
      </Button>


      <Box>
      <Dialog open={isDialogOpen} onClose={closeDialog}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this feature flag? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>



      {/* Stages Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {/* <TableCell>Index</TableCell> */}
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>KEY</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {flags.map((flag: any, index: number) => (
              <TableRow key={flag.id}>
                {/* <TableCell>{index + 1}</TableCell> */}
                <TableCell>{flag.name}</TableCell>
                <TableCell>{flag.description}</TableCell>
                <TableCell>{flag.key}</TableCell>
                <TableCell>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', pr: '100px' }}>

                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => openDialog(flag.id)}
                  >
                    Delete
                  </Button>
                 </Box>
                 </TableCell>
                </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}



export default function ProjectDetailPage() {
  const { appId } = useParams();
  const navigate = useNavigate();

  const { data, loading, error, refetch } = useQuery(GET_APPS, {
    variables: { applicationId: Number(appId) },
  });

  const [deleteApplication] = useMutation(DELETE_APPLICATION, {
    onCompleted: () => {
      navigate('/'); // Redirect to the root page on success
    },
    onError: (err) => {
      console.error('Error deleting application:', err);
    },
    update: (cache, { data: { deleteApplication } }) => {
      // Read the existing cache for GET_APPLICATIONS
      const existingData: any = cache.readQuery({ query: GET_APPLICATIONS });
  
      if (existingData) {
        // Filter out the deleted application
        const updatedApplications = existingData.applications.nodes.filter(
          (app: any) => app.id !== Number(appId)
        );
  
        // Write the updated data back to the cache
        cache.writeQuery({
          query: GET_APPLICATIONS,
          data: {
            applications: {
              ...existingData.applications,
              nodes: updatedApplications,
            },
          },
        });
      }
    },
  });

  const [updateApplication] = useMutation(UPDATE_APPLICATION, {
    onCompleted: () => {
      refetch(); // Refetch the application data after update
    },
    onError: (err) => {
      console.error('Error updating application:', err);
    },
  });

  const [selectedTab, setSelectedTab] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [cicdPayload, setCicdPayload] = useState<string>('');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
    if (newValue === 2 && data?.application?.cicdPayload) {
      setCicdPayload(JSON.stringify(data.application.cicdPayload)); // Set default value for CI/CD Payload tab
    }
  };

  const handleCicdPayloadChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCicdPayload(event.target.value);
  };

  const handleCicdPayloadSubmit = () => {
    try {
      const parsedPayload = JSON.parse(cicdPayload); // Ensure valid JSON
      updateApplication({
        variables: {
          input: {
            id: Number(appId),
            patch: {
              cicdPayload: parsedPayload,
            },
          },
        },
      });
    } catch (err) {
      console.error('Invalid JSON:', err);
      alert('Please enter valid JSON.');
    }
  };

  const handleDelete = () => {
    deleteApplication({
      variables: {
        input: {
          id: Number(appId),
        },
      },
    });
    setIsDialogOpen(false); // Close the dialog after deletion
  };

  const openDialog = () => setIsDialogOpen(true);
  const closeDialog = () => setIsDialogOpen(false);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  return (
    <Box>
      <Typography variant="h2" gutterBottom>
        {data.application.name}
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          color="error"
          onClick={openDialog}
        >
          Delete Application
        </Button>
      </Box>

      <Dialog open={isDialogOpen} onClose={closeDialog}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this application? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Tabs value={selectedTab} onChange={handleTabChange} sx={{ mb: 3 }}>
        {TABS.map((tab, i) => (
          <Tab key={`tabindex-${i}`} label={tab.name} />
        ))}
      </Tabs>

      {/* Tab Content */}
      {selectedTab === 0 && (
        <FlagsTable refetch={refetch} flags={data.application.featureFlagsByAppId.nodes} />
      )}
      {selectedTab === 1 && <VersionsTable />}
      {selectedTab === 2 && (
        <Box>
          <TextField
            fullWidth
            multiline
            minRows={6}
            value={cicdPayload}
            onChange={handleCicdPayloadChange}
            variant="outlined"
            label="CI/CD Payload (JSON)"
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleCicdPayloadSubmit}
            sx={{ mt: 2 }}
          >
            Submit
          </Button>
        </Box>
      )}
    </Box>
  );
}


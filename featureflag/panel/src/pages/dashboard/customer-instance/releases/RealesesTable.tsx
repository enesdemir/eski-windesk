import axios from 'axios';
import gql from 'graphql-tag';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';

import {
  Box,
  Table,
  Paper,
  Select,
  Dialog,
  Button,
  TableRow,
  MenuItem,
  TableBody,
  TableCell,
  TableHead,
  DialogTitle,
  DialogActions,
  DialogContent,
  TableContainer,
  DialogContentText,
} from '@mui/material';

const GET_APP_ID = gql`
  query App($condition: CustomerInstanceCondition) {
    customerInstances(condition: $condition) {
      nodes {
        appId
      }
    }
  }
`;

const GET_VERSIONS = gql`
  query Nodes($condition: ApplicationCondition) {
    applications(condition: $condition) {
      nodes {
        cicdPayload
        versionsByAppId {
          nodes {
            versionNumber
            createdAt
          }
        }
      }
    }
  }
`;

const GET_STAGES = gql`
  query Releases($last: Int, $condition: CustomerInstancesStageCondition) {
    customerInstancesStages(condition: $condition) {
      nodes {
        key
        releasesByCustomerInstanceStageId(last: $last) {
          nodes {
            customerInstanceStageId
            version
          }
        }
        name
        id
      }
    }
  }
`;

const CREATE_RELEASE = gql`
  mutation CreateRelease($input: CreateReleaseInput!) {
    createRelease(input: $input) {
      release {
        id
      }
    }
  }
`;

const Releases = () => {
  const { instanceId } = useParams();
  const [appId, setAppId] = useState<string | null>(null);
  const [versions, setVersions] = useState<any[]>([]);
  const [selectedVersions, setSelectedVersions] = useState<{ [key: string]: string }>({});
  const [confirmationDialog, setConfirmationDialog] = useState<{
    open: boolean;
    stage: any;
    version: string | null;
  }>({ open: false, stage: null, version: null });

  const { data: appData } = useQuery(GET_APP_ID, {
    variables: { condition: { id: instanceId ? ~~instanceId : 0 } },
    skip: !instanceId,
    onCompleted: (data) => {
      const appId = data?.customerInstances?.nodes[0]?.appId;
      setAppId(appId);
    },
  });

  const { data: versionsData } = useQuery(GET_VERSIONS, {
    variables: { condition: { id: appId ? ~~appId : 0 } },
    skip: !appId,
    onCompleted: (data) => {
      const versions = data?.applications?.nodes[0]?.versionsByAppId?.nodes || [];
      setVersions(versions);
    },
    fetchPolicy: 'no-cache',
  });

  const { data: stagesData, refetch: refetchStages } = useQuery(GET_STAGES, {
    variables: { last: 1, condition: { customerInstanceId: instanceId ? ~~instanceId : 0 } },
    skip: !instanceId,
    onCompleted: (data) => {
      const stages = data?.customerInstancesStages?.nodes || [];
      const initialSelectedVersions: { [key: string]: string } = {};
      stages.forEach((stage: any) => {
        const lastRelease = stage.releasesByCustomerInstanceStageId?.nodes[0];
        if (lastRelease) {
          initialSelectedVersions[stage.id] = lastRelease.version;
        }
      });
      setSelectedVersions(initialSelectedVersions);
    },
    fetchPolicy: 'no-cache',

  });

  const [createRelease] = useMutation(CREATE_RELEASE);

  const handleVersionChange = (stage: any, version: string) => {
    // Open the confirmation dialog
    setConfirmationDialog({ open: true, stage, version });
    // Log the required values

  };

  const handleConfirmRelease = () => {
    console.log(confirmationDialog.stage, confirmationDialog.version)
    if (confirmationDialog.stage && confirmationDialog.version) {
      console.log("cicd_payload:", versionsData?.applications?.nodes[0]?.cicdPayload);
      console.log("Stage Key:", confirmationDialog.stage.key);
      console.log("Version:", confirmationDialog.version);
      axios.post('https://n8n.dev.windeskfm.com/webhook/deploy-handler', {
        "version": confirmationDialog.version,
        "projectName": versionsData?.applications?.nodes[0]?.cicdPayload.map((i: { name: any; }): any => i.name).join(','),
        "target": confirmationDialog.stage.key
      }).
        then((response) => {
          createRelease({
            variables: {
              input: {
                release: {
                  customerInstanceStageId: ~~confirmationDialog.stage.id,
                  version: confirmationDialog.version,
                },
              },
            },
          }).then(() => {
            refetchStages();
            // Optimistically update the selectedVersions state
            setSelectedVersions((prev) => ({
              ...prev,
              [confirmationDialog.stage.id ? ~~confirmationDialog.stage.id : 0]: confirmationDialog.version,
            }));
            setConfirmationDialog({ open: false, stage: null, version: null });
          });
        })

    }
  };

  const handleCancelRelease = () => {
    setConfirmationDialog({ open: false, stage: null, version: null });
  };

  const stages = stagesData?.customerInstancesStages?.nodes || [];

  return (
    <Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Stage Name</TableCell>
              <TableCell>Version</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stages.map((stage: any) => (
              <TableRow key={stage.id}>
                <TableCell>{stage.name}</TableCell>
                <TableCell>
                  <Select
                    size="small"
                    value={selectedVersions[stage.id] || ""} // Ensure a fallback value
                    onChange={(e) => handleVersionChange(stage, e.target.value)}
                    displayEmpty
                  >
                    <MenuItem value="" disabled>
                      Select Version
                    </MenuItem>
                    {versions.map((version) => (
                      <MenuItem key={version.versionNumber} value={version.versionNumber}>
                        {version.versionNumber}
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmationDialog.open}
        onClose={handleCancelRelease}
      >
        <DialogTitle>Confirm Release</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to create a release for this stage with version "{confirmationDialog.version}"?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelRelease} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleConfirmRelease} color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Releases;
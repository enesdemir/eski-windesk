import React, { useState } from 'react';
import { gql, useMutation } from '@apollo/client';
import {
  Box,
  Table,
  Paper,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TableContainer,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

export const DELETE_STAGE = gql`
  mutation DeleteCustomerInstancesStage($input: DeleteCustomerInstancesStageInput!) {
    deleteCustomerInstancesStage(input: $input) {
      clientMutationId
    }
  }
`;

export function StagesTable({
  stages,
  refetchStages,
}: {
  stages: any[];
  refetchStages: () => void;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);

  const [deleteStage] = useMutation(DELETE_STAGE, {
    onCompleted: () => {
      refetchStages(); // Refetch the stages after deletion
      setIsDialogOpen(false);
    },
    onError: (err) => {
      console.error('Error deleting stage:', err);
    },
  });

  const openDialog = (stageId: number) => {
    setSelectedStageId(stageId);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedStageId(null);
  };

  const handleDelete = () => {
    if (selectedStageId) {
      deleteStage({
        variables: {
          input: {
            id: selectedStageId,
          },
        },
      });
    }
  };

  return (
    <Box>
      {/* Confirmation Dialog */}
      <Dialog open={isDialogOpen} onClose={closeDialog}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this stage? This action cannot be undone.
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

      {/* Stages Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stages.map((stage: any) => (
              <TableRow key={stage.id}>
                <TableCell>{stage.name}</TableCell>
                <TableCell sx={{ display: 'flex', justifyContent: 'flex-end',pr:'100px' }}>
                  <Button
                    variant="outlined"
                    color="error"
                    onClick={() => openDialog(stage.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

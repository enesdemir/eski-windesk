import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { gql, useMutation } from '@apollo/client';
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from '@mui/material';

export const DELETE_LIMITER = gql`
mutation DeleteCustomerInstancesKeyLimiter($input: DeleteCustomerInstancesKeyLimiterInput!) {
  deleteCustomerInstancesKeyLimiter(input: $input) {
    clientMutationId
  }
}
`;

export function LimitTable({ loading, error, customerInstancesKeyLimiters,refetch }: any) {
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error?.message}</p>;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  
  const [deleteStage] = useMutation(DELETE_LIMITER, {
    onCompleted: () => {
      refetch(); // Refetch the stages after deletion
      setIsDialogOpen(false);
    },
    onError: (err) => {
      console.error('Error deleting stage:', err);
    },
  });

  const openDialog = (stageId: number) => {
    setSelectedId(stageId);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedId(null);
  };

  const handleDelete = () => {
    if (selectedId) {
      deleteStage({
        variables: {
          input: {
            id: selectedId,
          },
        },
      });
    }
  };

  return (
    <Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Key</TableCell>
              <TableCell>Limit</TableCell>
              <TableCell>Current Count</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Updated At</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {customerInstancesKeyLimiters.nodes.map((limiter: any) => (
              <TableRow key={limiter.id}>
                <TableCell>{limiter.name}</TableCell>
                <TableCell>{limiter.key}</TableCell>
                <TableCell>{limiter.limit}</TableCell>
                <TableCell>{limiter.currentCount}</TableCell>
                <TableCell>{new Date(limiter.createdAt).toLocaleString()}</TableCell>
                <TableCell>{new Date(limiter.updatedAt).toLocaleString()}</TableCell>
                  
                <TableCell>
                  <Button variant="contained" color="error" onClick={() => openDialog(limiter.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={isDialogOpen} onClose={closeDialog}>
        <DialogTitle>Delete Stage</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this Limiter?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog} color="primary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

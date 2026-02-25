import React, { useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
} from '@mui/material';

export function AddStageModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (arg:any) => void;
}) {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');

  const handleSubmit = () => {
    onSubmit({name, key});
    setName(''); // Clear the input field
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add New Stage</DialogTitle>
      <DialogContent>
        <TextField
          label="Stage Name"
          fullWidth
          margin="normal"
          value={name}
          onChange={(e) => setName(e.target.value)}
        /> 
        
          <TextField
          label="Stage key (for ci/cd)"
          fullWidth
          margin="normal"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} color="primary" variant="contained">
          Add Stage
        </Button>
      </DialogActions>
    </Dialog>
  );
}

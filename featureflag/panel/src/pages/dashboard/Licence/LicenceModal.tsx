import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  TextareaAutosize,
} from '@mui/material';
function makeid(length: number) {
  let result = '';
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result;
}

export function LicenceModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [generatedCode, setGeneratedCode] = useState('');

  const handleSave = () => {
    onSubmit(generatedCode);

  }
  const handleSubmit = () => {
    setGeneratedCode(makeid(256)); // Clear the input field
  };
  useEffect(() => {
    if (open) handleSubmit()
  }, [open])

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create A new Licence Key</DialogTitle>
      <DialogContent>
        <TextareaAutosize
          style={{ width: '100%' }}
          minRows={8}
          disabled={true}
          value={generatedCode}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Close
        </Button>
        <Button onClick={handleSave} disabled={generatedCode.length <= 0} color="primary" variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

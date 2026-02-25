import { useState } from 'react';

import {
  Dialog,
  Button,
  TextField,
  DialogTitle,
  DialogActions,
  DialogContent,
  Snackbar,
} from '@mui/material';

import Transition from '../../../components/transactionComp/slideTransaction';
import { gql, useMutation } from '@apollo/client';

export const CREATE_FEATURE_FLAG = gql`
mutation CreateFeatureFlag($input: CreateFeatureFlagInput!) {
  createFeatureFlag(input: $input) {
    featureFlag {
      id
      key
      name
      description
    }
  }
}`

export function AddFeatureFlagModal({
  open,
  onClose,
  appId,
}: {
  open: boolean;
  appId: string | undefined;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [createFlag, { loading }] = useMutation(CREATE_FEATURE_FLAG)
  const [snackText, setSnackText] = useState<string | null>(null);
  const closeSnack = () => { setSnackText(null); }


  const onError = () => {
    setSnackText('An error occurred. Please try again later')
  }
  const handleSubmit = async () => {
    if (!appId) onError()
    await createFlag({
      variables: {
        "input": {
          "featureFlag": {
            "appId": ~~(appId as string),
            key,
            name,
            description
          }
        }
      }
    }).then(() => {
      setName('');
      setKey('');
      setDescription('');
      onClose();
    }).catch(() => {
      onError()
    })

  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" TransitionComponent={Transition}>
      <DialogTitle>Add New Feature Flag</DialogTitle>
      <DialogContent>
        <TextField
          label="Name"
          fullWidth
          margin="normal"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          label="Key"
          fullWidth
          margin="normal"
          value={key}
          onChange={(e) => setKey(e.target.value)}
        />
        <TextField
          label="Description"
          fullWidth
          margin="normal"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading} color="secondary">
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading} color="primary" variant="contained">
          Add
        </Button>
      </DialogActions>
      <Snackbar
        open={snackText !== null
        }
        autoHideDuration={5000}
        onClose={closeSnack}
        message={snackText}
      />
    </Dialog>
  );
}

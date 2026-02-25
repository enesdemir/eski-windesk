import React, { useState } from 'react';
import {
  Dialog,
  Button,
  TextField,
  DialogTitle,
  DialogActions,
  DialogContent,
} from '@mui/material';
import { useMutation, gql, useLazyQuery } from '@apollo/client';
import { useParams } from 'src/routes/hooks/use-params';

const CREATE_CUSTOMER_INSTANCES_KEY_LIMITER = gql`
  mutation CreateCustomerInstancesKeyLimiter($input: CreateCustomerInstancesKeyLimiterInput!) {
    createCustomerInstancesKeyLimiter(input: $input) {
      __typename
    }
  }
`;

export function LimitModal({
  open,
  onClose,
  onSubmit,
  refetch,
}: {
  open: boolean;
  refetch: () => void;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const formDefaultState = {
    key: '',
    description: '',
    limit: 0,
  };
  const { instanceId } = useParams();

  const [formState, setFormState] = useState(formDefaultState);
  const [createLimiter] = useMutation(CREATE_CUSTOMER_INSTANCES_KEY_LIMITER);

  const handleSave = async () => {
    try {
      await createLimiter({
        variables: {
          input: {
            customerInstancesKeyLimiter: {
              currentCount: 0,
              customerInstanceId: Number(instanceId) ?? 0,
              key: formState.key,
              limit: Number(formState.limit) ?? 0,
              name: formState.key,
            },
          },
        },
      });
      onSubmit(formState.key);
      refetch();
    } catch (error) {
      console.error("Error creating limiter:", error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create A new limit and counter</DialogTitle>
      <DialogContent>
        <TextField
          label="Key"
          fullWidth
          margin="normal"
          value={formState.key}
          onChange={(e) => {
            setFormState({ ...formState, key: e.target.value });
          }}
        />
        <TextField
          label="Limit Count"
          fullWidth
          type="number"
          margin="normal"
          value={formState.limit}
          onChange={(e) => {
            setFormState({ ...formState, limit: Number(e.target.value) ?? 0 });
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">
          Close
        </Button>
        <Button onClick={handleSave} color="primary" variant="contained">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

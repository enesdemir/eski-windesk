import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { gql, useQuery, useMutation } from '@apollo/client';
import { Box, Button, DialogContentText, Snackbar } from '@mui/material';
import { LicenceModal } from './LicenceModal';
import MD5 from "crypto-js/md5";
import React from 'react';

export const UPDATE_PROJECT_LK = gql`
mutation UpdateCustomerInstance($input: UpdateCustomerInstanceInput!) {
  updateCustomerInstance(input: $input) {
    __typename
  }
}`

export default function licenceKeyPage() {
  const { instanceId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [updateLicenceKey] = useMutation(UPDATE_PROJECT_LK);

  const closeSnack = () => { setSnackText(null); }
  const [snackText, setSnackText] = React.useState<string | null>(null);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleAddLicenceKey = async (key: string) => {
    updateLicenceKey({
      variables: {
        "input": {
          "id": instanceId ? ~~instanceId : 0,
          "patch": {
            "licenceKey": MD5(key).toString()
          }
        }
      }
    }).then(async () => {
      setSnackText(`Licence Key created successfully`);
      closeModal();
    }).catch(() => setSnackText(`Failed to create Licence Key`))

  };

  return (
    <Box>
      <Button
        variant="contained"
        color="primary"
        onClick={openModal}
        sx={{ mb: 2 }}
        disabled={false} // Flags yükleniyorsa düğmeyi devre dışı bırak
      >
        Generate a new Licence code
      </Button>
      <DialogContentText>
        Code will be generated once and won't be saved, this means you can access it again.
        In case of any problem you can generate a new code.
      </DialogContentText>
      {/* Stages Table */}
      {/* <StagesTable stages={stages || []} refetchStages={refetch} /> */}

      {/* Add Stage Modal */}
      <LicenceModal open={isModalOpen} onClose={closeModal} onSubmit={handleAddLicenceKey} />
      <Snackbar
        open={snackText !== null}
        autoHideDuration={5000}
        onClose={closeSnack}
        message={snackText}
      />
    </Box>
  );
}

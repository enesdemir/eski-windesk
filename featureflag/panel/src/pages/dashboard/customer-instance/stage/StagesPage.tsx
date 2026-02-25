import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { gql, useQuery, useMutation } from '@apollo/client';

import { Box, Button } from '@mui/material';

import { StagesTable } from './StagesTable';

import { AddStageModal } from './AddStageModal';

export const CREATE_STAGE = gql`
 mutation CreateCustomerInstancesStage($input: CreateCustomerInstancesStageInput!) {
  createCustomerInstancesStage(input: $input) {
    __typename
  }
}
`;

export default function StagesPage({ stages, refetch }: { stages: any[]; refetch: () => void }) {
  const { instanceId } = useParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createStage] = useMutation(CREATE_STAGE);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const handleAddStage = async ({name,key}:{name:string,key:string}) => {
    try {
      // 1. Yeni Stage oluştur
      const { data: createStageResponse } = await createStage({
        variables: {
          "input": {
            "customerInstancesStage": {
              name,
              key,
              "customerInstanceId": Number(instanceId)
            }
          }
        }
      });
      refetch();
      closeModal();
    } catch (error) {
      console.error('Error adding stage and linking to feature flags:', error);
    }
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
        Add Stage
      </Button>

      {/* Stages Table */}
      <StagesTable stages={stages || []} refetchStages={refetch} />

      {/* Add Stage Modal */}
      <AddStageModal open={isModalOpen} onClose={closeModal} onSubmit={handleAddStage} />
    </Box>
  );
}

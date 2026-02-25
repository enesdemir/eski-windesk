import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Button, Snackbar } from '@mui/material';
import { LimitModal } from './LimitModal';
import { LimitTable } from './LimitTable';
import { gql, useQuery } from '@apollo/client';

const CUSTOMER_INSTANCES_KEY_LIMITERS = gql`
  query CustomerInstancesKeyLimiters($condition: CustomerInstancesKeyLimiterCondition) {
    customerInstancesKeyLimiters(condition: $condition) {
      nodes {
        nodeId
        id
        customerInstanceId
        name
        key
        limit
        currentCount
        createdAt
        updatedAt
      }
    }
  }
`;
export default function LimitPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [snackText, setSnackText] = useState<string | null>(null);
  const { instanceId } = useParams();

  const closeSnack = () => setSnackText(null);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const { loading, error, data, refetch } = useQuery(CUSTOMER_INSTANCES_KEY_LIMITERS, {
    variables: { condition: { customerInstanceId: Number(instanceId) ?? 0 } },
  });
  const handleAddLicenceKey = async (key: string) => {
    setSnackText(`Limit created successfully`);
    closeModal();
    refetch();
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
        Create A new Limit
      </Button>

      {/* Stages Table */}
      <LimitTable refetch={refetch} loading={loading} error={error} customerInstancesKeyLimiters={data?.customerInstancesKeyLimiters} />

      {/* Add Stage Modal */}
      <LimitModal refetch={refetch} open={isModalOpen} onClose={closeModal} onSubmit={handleAddLicenceKey} />
      <Snackbar
        open={snackText !== null}
        autoHideDuration={5000}
        onClose={closeSnack}
        message={snackText}
      />
    </Box>
  );
}

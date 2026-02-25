import { gql, useQuery } from '@apollo/client';
import { Outlet, useParams } from 'react-router-dom';

import { Box, Typography } from '@mui/material';

const GET_CUSTOMER_INSTANCES = gql`
 query customerInstances {
  customerInstances {
    nodes {
      id
      name
      appId
    }
  }
}`

export default function customerInstancePAge() {
  const { instanceId } = useParams(); // URL'den appId alıyoruz
  const { data, loading, error } = useQuery(GET_CUSTOMER_INSTANCES);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  return (
    <Box display="flex" height="100vh">
      <Box flex={1} p={3}>
        {instanceId ? <Outlet /> : <Typography>Select a customer instance to view its details.</Typography>}
      </Box>
    </Box>
  );
}

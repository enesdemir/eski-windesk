import { gql, useQuery } from '@apollo/client';
import { Outlet, useParams } from 'react-router-dom';

import { Box, Typography } from '@mui/material';

// GraphQL query to fetch projects
const GET_APPLICATIONS = gql`
 query applications {
  applications {
    nodes {
      name
      id
      nodeId
    }
  }
}
`;
export default function ProjectsPage() {
  const { appId } = useParams(); // URL'den appId alıyoruz
  const { data, loading, error } = useQuery(GET_APPLICATIONS);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>Error: {error.message}</Typography>;

  return (
    <Box display="flex" height="100vh">
      <Box flex={1} p={3}>
        {appId ? <Outlet /> : <Typography>Select a project to view its details.</Typography>}
      </Box>
    </Box>
  );
}

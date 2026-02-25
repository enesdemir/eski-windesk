import React, { useState } from 'react';
import { Box, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import { useParams } from 'react-router';
import { useQuery, gql } from '@apollo/client';
import { format } from 'date-fns';

const GET_VERSIONS = gql`
  query Versions($condition: VersionCondition) {
    versions(condition: $condition) {
      nodes {
        versionNumber
        createdAt
      }
    }
  }
`;


export function VersionsTable() {
  const { appId } = useParams<{ appId: string }>();
  const { data, loading, error } = useQuery(GET_VERSIONS, {
    variables: {
      condition: {
        appId: appId ? ~~appId : 0
      },
    },
  });

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const versions = data?.versions?.nodes || [];

  return (
    <Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Version Number</TableCell>
              <TableCell>Created At</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {versions.map((version: any, index: number) => (
              <TableRow key={index}>
                <TableCell>{version.versionNumber}</TableCell>
                <TableCell>{format(new Date(version.createdAt), 'yyyy-MM-dd HH:mm:ss')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
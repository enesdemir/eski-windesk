import React, { useMemo } from 'react';
import { gql, useQuery, useMutation } from '@apollo/client';

import {
  Table,
  Paper,
  Switch,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Typography,
  TableContainer,
} from '@mui/material';

import { useParams } from 'src/routes/hooks';

export const CREATE_CI_FLAG_VALUE = gql`
mutation CreateFeatureFlagsValue($input: CreateFeatureFlagsValueInput!) {
  createFeatureFlagsValue(input: $input) {
    __typename
  }
}`;

export const UPDATE_CI_FLAG_VALUE = gql`
mutation UpdateFeatureFlagsValue($input: UpdateFeatureFlagsValueInput!) {
  updateFeatureFlagsValue(input: $input) {
    clientMutationId
  }
}`;

export const GET_CI_FLAG_VALUE = gql`
query GetCustomerInstanceFeatureFlagsValues($customerInstanceId: Int) {
  getCustomerInstanceFeatureFlagsValues(customerInstanceId: $customerInstanceId) {
    nodes {
      featureFlagValueId
      customerInstanceId
      customerInstanceName
      featureFlagId
      featureFlagName
      isEnabled
      stageId
      stageName
    }
  }
}`;

export function FeatureFlagsTable({
  flags,
  stages,
}: {
  flags: any[];
  stages: { id: string; name: string }[];
}) {
  const { instanceId } = useParams();
  const [createFeatureFlagsValue] = useMutation(CREATE_CI_FLAG_VALUE);
  const [updateFeatureFlagsValue] = useMutation(UPDATE_CI_FLAG_VALUE);
  const { data: ciFlagValues, loading, refetch } = useQuery(GET_CI_FLAG_VALUE, {
    variables: { customerInstanceId: Number(instanceId) }
  });

  const flagValuesMap = useMemo(() => {
    if (!ciFlagValues) return {};
    const map: { [key: string]: { [key: string]: any } } = {};
    ciFlagValues.getCustomerInstanceFeatureFlagsValues.nodes.forEach((node: any) => {
      if (!map[node.featureFlagId]) {
        map[node.featureFlagId] = {};
      }
      map[node.featureFlagId][node.stageId] = node;
    });
    return map;
  }, [ciFlagValues]);

  const handleFlagStageChange = async (flagId: string, stageId: string, isEnabled: boolean) => {
    const existingFlagValue = flagValuesMap[flagId]?.[stageId];
    if (existingFlagValue) {
      await updateFeatureFlagsValue({
        variables: {
          input: {
            id: existingFlagValue.featureFlagValueId,
            patch: {
              isEnabled,
            },
          },
        },
      });
    } else {
      await createFeatureFlagsValue({
        variables: {
          input: {
            featureFlagsValue: {
              customerInstanceId: Number(instanceId),
              featureFlagId: Number(flagId),
              isEnabled,
              stageId: Number(stageId),
            },
          },
        },
      });
    }
    refetch();
  };

  return (
    <TableContainer component={Paper} sx={{ mb: 3 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Key</TableCell>
            <TableCell>Description</TableCell>
            <TableCell sx={{ width: '14rem' }} size="small">Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {flags.map((flag: any) => (
            <TableRow key={flag.id}>
              <TableCell>{flag.name}</TableCell>
              <TableCell>{flag.key}</TableCell>
              <TableCell>{flag.description}</TableCell>
              <TableCell size="small">
                {stages.map((stage: any) => (
                  <div key={stage.id} style={{ display: 'flex', paddingRight: '20%', justifyContent: 'space-between', alignItems: 'center', }}>
                    <Typography variant="body2">{stage.name}</Typography>
                    <Switch
                      checked={flagValuesMap[flag.id]?.[stage.id]?.isEnabled || false}
                      onChange={(event) => {
                        handleFlagStageChange(flag.id, stage.id, event.target.checked);
                      }}
                      color="primary"
                    />
                  </div>
                ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}



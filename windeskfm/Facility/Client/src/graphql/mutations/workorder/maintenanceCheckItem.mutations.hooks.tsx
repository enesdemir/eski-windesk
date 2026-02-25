import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AddChecksToMaintenanceNodesDocument = gql`
    mutation AddChecksToMaintenanceNodes($addChecksToMaintenanceNodesInput: AddChecksToMaintenanceNodesInput!) @api(name: workspace) {
  addChecksToMaintenanceNodes(
    addChecksToMaintenanceNodesInput: $addChecksToMaintenanceNodesInput
  ) {
    message
    status
  }
}
    `;
export type AddChecksToMaintenanceNodesMutationFn = Apollo.MutationFunction<Types.AddChecksToMaintenanceNodesMutation, Types.AddChecksToMaintenanceNodesMutationVariables>;

/**
 * __useAddChecksToMaintenanceNodesMutation__
 *
 * To run a mutation, you first call `useAddChecksToMaintenanceNodesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddChecksToMaintenanceNodesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addChecksToMaintenanceNodesMutation, { data, loading, error }] = useAddChecksToMaintenanceNodesMutation({
 *   variables: {
 *      addChecksToMaintenanceNodesInput: // value for 'addChecksToMaintenanceNodesInput'
 *   },
 * });
 */
export function useAddChecksToMaintenanceNodesMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddChecksToMaintenanceNodesMutation, Types.AddChecksToMaintenanceNodesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddChecksToMaintenanceNodesMutation, Types.AddChecksToMaintenanceNodesMutationVariables>(AddChecksToMaintenanceNodesDocument, options);
      }
export type AddChecksToMaintenanceNodesMutationHookResult = ReturnType<typeof useAddChecksToMaintenanceNodesMutation>;
export type AddChecksToMaintenanceNodesMutationResult = Apollo.MutationResult<Types.AddChecksToMaintenanceNodesMutation>;
export type AddChecksToMaintenanceNodesMutationOptions = Apollo.BaseMutationOptions<Types.AddChecksToMaintenanceNodesMutation, Types.AddChecksToMaintenanceNodesMutationVariables>;
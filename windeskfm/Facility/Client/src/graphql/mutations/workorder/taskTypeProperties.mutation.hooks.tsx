import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateTaskTypePropertiesDocument = gql`
    mutation UpdateTaskTypeProperties($updateTaskTypeProperties: UpdateTaskTypePropertiesInput!) @api(name: workspace) {
  updateTaskTypeProperties(updateTaskTypeProperties: $updateTaskTypeProperties) {
    id
  }
}
    `;
export type UpdateTaskTypePropertiesMutationFn = Apollo.MutationFunction<Types.UpdateTaskTypePropertiesMutation, Types.UpdateTaskTypePropertiesMutationVariables>;

/**
 * __useUpdateTaskTypePropertiesMutation__
 *
 * To run a mutation, you first call `useUpdateTaskTypePropertiesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateTaskTypePropertiesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateTaskTypePropertiesMutation, { data, loading, error }] = useUpdateTaskTypePropertiesMutation({
 *   variables: {
 *      updateTaskTypeProperties: // value for 'updateTaskTypeProperties'
 *   },
 * });
 */
export function useUpdateTaskTypePropertiesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateTaskTypePropertiesMutation, Types.UpdateTaskTypePropertiesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateTaskTypePropertiesMutation, Types.UpdateTaskTypePropertiesMutationVariables>(UpdateTaskTypePropertiesDocument, options);
      }
export type UpdateTaskTypePropertiesMutationHookResult = ReturnType<typeof useUpdateTaskTypePropertiesMutation>;
export type UpdateTaskTypePropertiesMutationResult = Apollo.MutationResult<Types.UpdateTaskTypePropertiesMutation>;
export type UpdateTaskTypePropertiesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateTaskTypePropertiesMutation, Types.UpdateTaskTypePropertiesMutationVariables>;
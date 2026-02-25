import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateTaskSubSlaDeliveredTimeDocument = gql`
    mutation updateTaskSubSlaDeliveredTime($updateTaskInput: UpdateTaskInput!) @api(name: workspace) {
  update(updateTaskInput: $updateTaskInput) {
    id
  }
}
    `;
export type UpdateTaskSubSlaDeliveredTimeMutationFn = Apollo.MutationFunction<Types.UpdateTaskSubSlaDeliveredTimeMutation, Types.UpdateTaskSubSlaDeliveredTimeMutationVariables>;

/**
 * __useUpdateTaskSubSlaDeliveredTimeMutation__
 *
 * To run a mutation, you first call `useUpdateTaskSubSlaDeliveredTimeMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateTaskSubSlaDeliveredTimeMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateTaskSubSlaDeliveredTimeMutation, { data, loading, error }] = useUpdateTaskSubSlaDeliveredTimeMutation({
 *   variables: {
 *      updateTaskInput: // value for 'updateTaskInput'
 *   },
 * });
 */
export function useUpdateTaskSubSlaDeliveredTimeMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateTaskSubSlaDeliveredTimeMutation, Types.UpdateTaskSubSlaDeliveredTimeMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateTaskSubSlaDeliveredTimeMutation, Types.UpdateTaskSubSlaDeliveredTimeMutationVariables>(UpdateTaskSubSlaDeliveredTimeDocument, options);
      }
export type UpdateTaskSubSlaDeliveredTimeMutationHookResult = ReturnType<typeof useUpdateTaskSubSlaDeliveredTimeMutation>;
export type UpdateTaskSubSlaDeliveredTimeMutationResult = Apollo.MutationResult<Types.UpdateTaskSubSlaDeliveredTimeMutation>;
export type UpdateTaskSubSlaDeliveredTimeMutationOptions = Apollo.BaseMutationOptions<Types.UpdateTaskSubSlaDeliveredTimeMutation, Types.UpdateTaskSubSlaDeliveredTimeMutationVariables>;
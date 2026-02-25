import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const DeleteNodeFromTaskDocument = gql`
    mutation DeleteNodeFromTask($deleteNodeFromTaskInput: [DeleteNodeFromTaskInput]!) @api(name: workspace) {
  deleteNodeFromTask(deleteNodeFromTaskInput: $deleteNodeFromTaskInput) {
    success
  }
}
    `;
export type DeleteNodeFromTaskMutationFn = Apollo.MutationFunction<Types.DeleteNodeFromTaskMutation, Types.DeleteNodeFromTaskMutationVariables>;

/**
 * __useDeleteNodeFromTaskMutation__
 *
 * To run a mutation, you first call `useDeleteNodeFromTaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useDeleteNodeFromTaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [deleteNodeFromTaskMutation, { data, loading, error }] = useDeleteNodeFromTaskMutation({
 *   variables: {
 *      deleteNodeFromTaskInput: // value for 'deleteNodeFromTaskInput'
 *   },
 * });
 */
export function useDeleteNodeFromTaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.DeleteNodeFromTaskMutation, Types.DeleteNodeFromTaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.DeleteNodeFromTaskMutation, Types.DeleteNodeFromTaskMutationVariables>(DeleteNodeFromTaskDocument, options);
      }
export type DeleteNodeFromTaskMutationHookResult = ReturnType<typeof useDeleteNodeFromTaskMutation>;
export type DeleteNodeFromTaskMutationResult = Apollo.MutationResult<Types.DeleteNodeFromTaskMutation>;
export type DeleteNodeFromTaskMutationOptions = Apollo.BaseMutationOptions<Types.DeleteNodeFromTaskMutation, Types.DeleteNodeFromTaskMutationVariables>;
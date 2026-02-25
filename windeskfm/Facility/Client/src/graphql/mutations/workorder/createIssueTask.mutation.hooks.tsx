import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Create_Issue_TaskDocument = gql`
    mutation Create_Issue_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
  create(createTaskInput: $createTaskInput) {
    id
    key
    taskCode
    taskNo
  }
}
    `;
export type Create_Issue_TaskMutationFn = Apollo.MutationFunction<Types.Create_Issue_TaskMutation, Types.Create_Issue_TaskMutationVariables>;

/**
 * __useCreate_Issue_TaskMutation__
 *
 * To run a mutation, you first call `useCreate_Issue_TaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreate_Issue_TaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createIssueTaskMutation, { data, loading, error }] = useCreate_Issue_TaskMutation({
 *   variables: {
 *      createTaskInput: // value for 'createTaskInput'
 *   },
 * });
 */
export function useCreate_Issue_TaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.Create_Issue_TaskMutation, Types.Create_Issue_TaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Create_Issue_TaskMutation, Types.Create_Issue_TaskMutationVariables>(Create_Issue_TaskDocument, options);
      }
export type Create_Issue_TaskMutationHookResult = ReturnType<typeof useCreate_Issue_TaskMutation>;
export type Create_Issue_TaskMutationResult = Apollo.MutationResult<Types.Create_Issue_TaskMutation>;
export type Create_Issue_TaskMutationOptions = Apollo.BaseMutationOptions<Types.Create_Issue_TaskMutation, Types.Create_Issue_TaskMutationVariables>;
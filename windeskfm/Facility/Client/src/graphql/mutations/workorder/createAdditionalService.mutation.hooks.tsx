import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Create_Additional_Service_TaskDocument = gql`
    mutation Create_Additional_Service_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
  create(createTaskInput: $createTaskInput) {
    id
    key
    taskCode
    taskNo
  }
}
    `;
export type Create_Additional_Service_TaskMutationFn = Apollo.MutationFunction<Types.Create_Additional_Service_TaskMutation, Types.Create_Additional_Service_TaskMutationVariables>;

/**
 * __useCreate_Additional_Service_TaskMutation__
 *
 * To run a mutation, you first call `useCreate_Additional_Service_TaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreate_Additional_Service_TaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createAdditionalServiceTaskMutation, { data, loading, error }] = useCreate_Additional_Service_TaskMutation({
 *   variables: {
 *      createTaskInput: // value for 'createTaskInput'
 *   },
 * });
 */
export function useCreate_Additional_Service_TaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.Create_Additional_Service_TaskMutation, Types.Create_Additional_Service_TaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Create_Additional_Service_TaskMutation, Types.Create_Additional_Service_TaskMutationVariables>(Create_Additional_Service_TaskDocument, options);
      }
export type Create_Additional_Service_TaskMutationHookResult = ReturnType<typeof useCreate_Additional_Service_TaskMutation>;
export type Create_Additional_Service_TaskMutationResult = Apollo.MutationResult<Types.Create_Additional_Service_TaskMutation>;
export type Create_Additional_Service_TaskMutationOptions = Apollo.BaseMutationOptions<Types.Create_Additional_Service_TaskMutation, Types.Create_Additional_Service_TaskMutationVariables>;
export const Resource_Request_Additional_Service_TaskDocument = gql`
    mutation Resource_Request_Additional_Service_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
  create(createTaskInput: $createTaskInput) {
    id
    key
    taskCode
    taskNo
  }
}
    `;
export type Resource_Request_Additional_Service_TaskMutationFn = Apollo.MutationFunction<Types.Resource_Request_Additional_Service_TaskMutation, Types.Resource_Request_Additional_Service_TaskMutationVariables>;

/**
 * __useResource_Request_Additional_Service_TaskMutation__
 *
 * To run a mutation, you first call `useResource_Request_Additional_Service_TaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useResource_Request_Additional_Service_TaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [resourceRequestAdditionalServiceTaskMutation, { data, loading, error }] = useResource_Request_Additional_Service_TaskMutation({
 *   variables: {
 *      createTaskInput: // value for 'createTaskInput'
 *   },
 * });
 */
export function useResource_Request_Additional_Service_TaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.Resource_Request_Additional_Service_TaskMutation, Types.Resource_Request_Additional_Service_TaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Resource_Request_Additional_Service_TaskMutation, Types.Resource_Request_Additional_Service_TaskMutationVariables>(Resource_Request_Additional_Service_TaskDocument, options);
      }
export type Resource_Request_Additional_Service_TaskMutationHookResult = ReturnType<typeof useResource_Request_Additional_Service_TaskMutation>;
export type Resource_Request_Additional_Service_TaskMutationResult = Apollo.MutationResult<Types.Resource_Request_Additional_Service_TaskMutation>;
export type Resource_Request_Additional_Service_TaskMutationOptions = Apollo.BaseMutationOptions<Types.Resource_Request_Additional_Service_TaskMutation, Types.Resource_Request_Additional_Service_TaskMutationVariables>;
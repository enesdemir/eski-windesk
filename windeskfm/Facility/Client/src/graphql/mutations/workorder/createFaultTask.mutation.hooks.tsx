import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Create_Fault_TaskDocument = gql`
    mutation Create_Fault_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
  create(createTaskInput: $createTaskInput) {
    id
    key
    taskCode
    taskNo
  }
}
    `;
export type Create_Fault_TaskMutationFn = Apollo.MutationFunction<Types.Create_Fault_TaskMutation, Types.Create_Fault_TaskMutationVariables>;

/**
 * __useCreate_Fault_TaskMutation__
 *
 * To run a mutation, you first call `useCreate_Fault_TaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreate_Fault_TaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createFaultTaskMutation, { data, loading, error }] = useCreate_Fault_TaskMutation({
 *   variables: {
 *      createTaskInput: // value for 'createTaskInput'
 *   },
 * });
 */
export function useCreate_Fault_TaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.Create_Fault_TaskMutation, Types.Create_Fault_TaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Create_Fault_TaskMutation, Types.Create_Fault_TaskMutationVariables>(Create_Fault_TaskDocument, options);
      }
export type Create_Fault_TaskMutationHookResult = ReturnType<typeof useCreate_Fault_TaskMutation>;
export type Create_Fault_TaskMutationResult = Apollo.MutationResult<Types.Create_Fault_TaskMutation>;
export type Create_Fault_TaskMutationOptions = Apollo.BaseMutationOptions<Types.Create_Fault_TaskMutation, Types.Create_Fault_TaskMutationVariables>;
export const Material_Request_Fault_TaskDocument = gql`
    mutation Material_Request_Fault_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
  create(createTaskInput: $createTaskInput) {
    id
    key
    taskCode
    taskNo
  }
}
    `;
export type Material_Request_Fault_TaskMutationFn = Apollo.MutationFunction<Types.Material_Request_Fault_TaskMutation, Types.Material_Request_Fault_TaskMutationVariables>;

/**
 * __useMaterial_Request_Fault_TaskMutation__
 *
 * To run a mutation, you first call `useMaterial_Request_Fault_TaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useMaterial_Request_Fault_TaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [materialRequestFaultTaskMutation, { data, loading, error }] = useMaterial_Request_Fault_TaskMutation({
 *   variables: {
 *      createTaskInput: // value for 'createTaskInput'
 *   },
 * });
 */
export function useMaterial_Request_Fault_TaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.Material_Request_Fault_TaskMutation, Types.Material_Request_Fault_TaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.Material_Request_Fault_TaskMutation, Types.Material_Request_Fault_TaskMutationVariables>(Material_Request_Fault_TaskDocument, options);
      }
export type Material_Request_Fault_TaskMutationHookResult = ReturnType<typeof useMaterial_Request_Fault_TaskMutation>;
export type Material_Request_Fault_TaskMutationResult = Apollo.MutationResult<Types.Material_Request_Fault_TaskMutation>;
export type Material_Request_Fault_TaskMutationOptions = Apollo.BaseMutationOptions<Types.Material_Request_Fault_TaskMutation, Types.Material_Request_Fault_TaskMutationVariables>;
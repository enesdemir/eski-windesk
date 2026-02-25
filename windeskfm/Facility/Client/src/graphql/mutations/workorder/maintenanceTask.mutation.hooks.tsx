import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StartCheckListValueDocument = gql`
    mutation StartCheckListValue($startCheckListValueInput: StartCheckListValueInput!) @api(name: workspace) {
  startCheckListValue(startCheckListValueInput: $startCheckListValueInput) {
    id
    labels
  }
}
    `;
export type StartCheckListValueMutationFn = Apollo.MutationFunction<Types.StartCheckListValueMutation, Types.StartCheckListValueMutationVariables>;

/**
 * __useStartCheckListValueMutation__
 *
 * To run a mutation, you first call `useStartCheckListValueMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useStartCheckListValueMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [startCheckListValueMutation, { data, loading, error }] = useStartCheckListValueMutation({
 *   variables: {
 *      startCheckListValueInput: // value for 'startCheckListValueInput'
 *   },
 * });
 */
export function useStartCheckListValueMutation(baseOptions?: Apollo.MutationHookOptions<Types.StartCheckListValueMutation, Types.StartCheckListValueMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.StartCheckListValueMutation, Types.StartCheckListValueMutationVariables>(StartCheckListValueDocument, options);
      }
export type StartCheckListValueMutationHookResult = ReturnType<typeof useStartCheckListValueMutation>;
export type StartCheckListValueMutationResult = Apollo.MutationResult<Types.StartCheckListValueMutation>;
export type StartCheckListValueMutationOptions = Apollo.BaseMutationOptions<Types.StartCheckListValueMutation, Types.StartCheckListValueMutationVariables>;
export const AcceptRegulationMessageDocument = gql`
    mutation AcceptRegulationMessage($acceptRegulationMessageInput: AcceptRegulationMessageInput!) @api(name: workspace) {
  acceptRegulationMessage(
    acceptRegulationMessageInput: $acceptRegulationMessageInput
  ) {
    id
  }
}
    `;
export type AcceptRegulationMessageMutationFn = Apollo.MutationFunction<Types.AcceptRegulationMessageMutation, Types.AcceptRegulationMessageMutationVariables>;

/**
 * __useAcceptRegulationMessageMutation__
 *
 * To run a mutation, you first call `useAcceptRegulationMessageMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAcceptRegulationMessageMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [acceptRegulationMessageMutation, { data, loading, error }] = useAcceptRegulationMessageMutation({
 *   variables: {
 *      acceptRegulationMessageInput: // value for 'acceptRegulationMessageInput'
 *   },
 * });
 */
export function useAcceptRegulationMessageMutation(baseOptions?: Apollo.MutationHookOptions<Types.AcceptRegulationMessageMutation, Types.AcceptRegulationMessageMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AcceptRegulationMessageMutation, Types.AcceptRegulationMessageMutationVariables>(AcceptRegulationMessageDocument, options);
      }
export type AcceptRegulationMessageMutationHookResult = ReturnType<typeof useAcceptRegulationMessageMutation>;
export type AcceptRegulationMessageMutationResult = Apollo.MutationResult<Types.AcceptRegulationMessageMutation>;
export type AcceptRegulationMessageMutationOptions = Apollo.BaseMutationOptions<Types.AcceptRegulationMessageMutation, Types.AcceptRegulationMessageMutationVariables>;
export const UpdateCheckListValueStatusDocument = gql`
    mutation UpdateCheckListValueStatus($updateCheckListValueStatusInput: UpdateCheckListValueStatusInput!) @api(name: workspace) {
  updateCheckListValueStatus(
    updateCheckListValueStatusInput: $updateCheckListValueStatusInput
  ) {
    id
  }
}
    `;
export type UpdateCheckListValueStatusMutationFn = Apollo.MutationFunction<Types.UpdateCheckListValueStatusMutation, Types.UpdateCheckListValueStatusMutationVariables>;

/**
 * __useUpdateCheckListValueStatusMutation__
 *
 * To run a mutation, you first call `useUpdateCheckListValueStatusMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCheckListValueStatusMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCheckListValueStatusMutation, { data, loading, error }] = useUpdateCheckListValueStatusMutation({
 *   variables: {
 *      updateCheckListValueStatusInput: // value for 'updateCheckListValueStatusInput'
 *   },
 * });
 */
export function useUpdateCheckListValueStatusMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCheckListValueStatusMutation, Types.UpdateCheckListValueStatusMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCheckListValueStatusMutation, Types.UpdateCheckListValueStatusMutationVariables>(UpdateCheckListValueStatusDocument, options);
      }
export type UpdateCheckListValueStatusMutationHookResult = ReturnType<typeof useUpdateCheckListValueStatusMutation>;
export type UpdateCheckListValueStatusMutationResult = Apollo.MutationResult<Types.UpdateCheckListValueStatusMutation>;
export type UpdateCheckListValueStatusMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCheckListValueStatusMutation, Types.UpdateCheckListValueStatusMutationVariables>;
export const CreateCheckItemValueDocument = gql`
    mutation CreateCheckItemValue($createCheckItemValueInput: CreateCheckItemValueInput!) @api(name: workspace) {
  createCheckItemValue(createCheckItemValueInput: $createCheckItemValueInput) {
    id
    key
    labels
  }
}
    `;
export type CreateCheckItemValueMutationFn = Apollo.MutationFunction<Types.CreateCheckItemValueMutation, Types.CreateCheckItemValueMutationVariables>;

/**
 * __useCreateCheckItemValueMutation__
 *
 * To run a mutation, you first call `useCreateCheckItemValueMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCheckItemValueMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCheckItemValueMutation, { data, loading, error }] = useCreateCheckItemValueMutation({
 *   variables: {
 *      createCheckItemValueInput: // value for 'createCheckItemValueInput'
 *   },
 * });
 */
export function useCreateCheckItemValueMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCheckItemValueMutation, Types.CreateCheckItemValueMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCheckItemValueMutation, Types.CreateCheckItemValueMutationVariables>(CreateCheckItemValueDocument, options);
      }
export type CreateCheckItemValueMutationHookResult = ReturnType<typeof useCreateCheckItemValueMutation>;
export type CreateCheckItemValueMutationResult = Apollo.MutationResult<Types.CreateCheckItemValueMutation>;
export type CreateCheckItemValueMutationOptions = Apollo.BaseMutationOptions<Types.CreateCheckItemValueMutation, Types.CreateCheckItemValueMutationVariables>;
export const SubmitChecklistValueEffortDocument = gql`
    mutation SubmitChecklistValueEffort($submitChecklistValueEffortInput: [SubmitChecklistValueEffortInput!]!) @api(name: workspace) {
  submitChecklistValueEffort(
    submitChecklistValueEffortInput: $submitChecklistValueEffortInput
  ) {
    id
  }
}
    `;
export type SubmitChecklistValueEffortMutationFn = Apollo.MutationFunction<Types.SubmitChecklistValueEffortMutation, Types.SubmitChecklistValueEffortMutationVariables>;

/**
 * __useSubmitChecklistValueEffortMutation__
 *
 * To run a mutation, you first call `useSubmitChecklistValueEffortMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSubmitChecklistValueEffortMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [submitChecklistValueEffortMutation, { data, loading, error }] = useSubmitChecklistValueEffortMutation({
 *   variables: {
 *      submitChecklistValueEffortInput: // value for 'submitChecklistValueEffortInput'
 *   },
 * });
 */
export function useSubmitChecklistValueEffortMutation(baseOptions?: Apollo.MutationHookOptions<Types.SubmitChecklistValueEffortMutation, Types.SubmitChecklistValueEffortMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SubmitChecklistValueEffortMutation, Types.SubmitChecklistValueEffortMutationVariables>(SubmitChecklistValueEffortDocument, options);
      }
export type SubmitChecklistValueEffortMutationHookResult = ReturnType<typeof useSubmitChecklistValueEffortMutation>;
export type SubmitChecklistValueEffortMutationResult = Apollo.MutationResult<Types.SubmitChecklistValueEffortMutation>;
export type SubmitChecklistValueEffortMutationOptions = Apollo.BaseMutationOptions<Types.SubmitChecklistValueEffortMutation, Types.SubmitChecklistValueEffortMutationVariables>;
export const AddNodeToSubTaskDocument = gql`
    mutation AddNodeToSubTask($addNodeToSubTaskInput: [AddNodeToSubTaskInput]!) @api(name: workspace) {
  addNodeToSubTask(addNodeToSubTaskInput: $addNodeToSubTaskInput)
}
    `;
export type AddNodeToSubTaskMutationFn = Apollo.MutationFunction<Types.AddNodeToSubTaskMutation, Types.AddNodeToSubTaskMutationVariables>;

/**
 * __useAddNodeToSubTaskMutation__
 *
 * To run a mutation, you first call `useAddNodeToSubTaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useAddNodeToSubTaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [addNodeToSubTaskMutation, { data, loading, error }] = useAddNodeToSubTaskMutation({
 *   variables: {
 *      addNodeToSubTaskInput: // value for 'addNodeToSubTaskInput'
 *   },
 * });
 */
export function useAddNodeToSubTaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.AddNodeToSubTaskMutation, Types.AddNodeToSubTaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.AddNodeToSubTaskMutation, Types.AddNodeToSubTaskMutationVariables>(AddNodeToSubTaskDocument, options);
      }
export type AddNodeToSubTaskMutationHookResult = ReturnType<typeof useAddNodeToSubTaskMutation>;
export type AddNodeToSubTaskMutationResult = Apollo.MutationResult<Types.AddNodeToSubTaskMutation>;
export type AddNodeToSubTaskMutationOptions = Apollo.BaseMutationOptions<Types.AddNodeToSubTaskMutation, Types.AddNodeToSubTaskMutationVariables>;
export const SubTaskMaterialRequestDocument = gql`
    mutation SubTaskMaterialRequest($subTaskMaterialRequestInput: SubTaskMaterialRequestInput) @api(name: workspace) {
  subTaskMaterialRequest(
    subTaskMaterialRequestInput: $subTaskMaterialRequestInput
  ) {
    id
  }
}
    `;
export type SubTaskMaterialRequestMutationFn = Apollo.MutationFunction<Types.SubTaskMaterialRequestMutation, Types.SubTaskMaterialRequestMutationVariables>;

/**
 * __useSubTaskMaterialRequestMutation__
 *
 * To run a mutation, you first call `useSubTaskMaterialRequestMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSubTaskMaterialRequestMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [subTaskMaterialRequestMutation, { data, loading, error }] = useSubTaskMaterialRequestMutation({
 *   variables: {
 *      subTaskMaterialRequestInput: // value for 'subTaskMaterialRequestInput'
 *   },
 * });
 */
export function useSubTaskMaterialRequestMutation(baseOptions?: Apollo.MutationHookOptions<Types.SubTaskMaterialRequestMutation, Types.SubTaskMaterialRequestMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SubTaskMaterialRequestMutation, Types.SubTaskMaterialRequestMutationVariables>(SubTaskMaterialRequestDocument, options);
      }
export type SubTaskMaterialRequestMutationHookResult = ReturnType<typeof useSubTaskMaterialRequestMutation>;
export type SubTaskMaterialRequestMutationResult = Apollo.MutationResult<Types.SubTaskMaterialRequestMutation>;
export type SubTaskMaterialRequestMutationOptions = Apollo.BaseMutationOptions<Types.SubTaskMaterialRequestMutation, Types.SubTaskMaterialRequestMutationVariables>;
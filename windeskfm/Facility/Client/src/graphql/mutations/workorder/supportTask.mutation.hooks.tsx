import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StartCheckListValueForSupportDocument = gql`
    mutation StartCheckListValueForSupport($startCheckListValueInput: StartCheckListValueInput!) @api(name: workspace) {
  startCheckListValueForSupport(
    startCheckListValueInput: $startCheckListValueInput
  ) {
    id
    labels
  }
}
    `;
export type StartCheckListValueForSupportMutationFn = Apollo.MutationFunction<Types.StartCheckListValueForSupportMutation, Types.StartCheckListValueForSupportMutationVariables>;

/**
 * __useStartCheckListValueForSupportMutation__
 *
 * To run a mutation, you first call `useStartCheckListValueForSupportMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useStartCheckListValueForSupportMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [startCheckListValueForSupportMutation, { data, loading, error }] = useStartCheckListValueForSupportMutation({
 *   variables: {
 *      startCheckListValueInput: // value for 'startCheckListValueInput'
 *   },
 * });
 */
export function useStartCheckListValueForSupportMutation(baseOptions?: Apollo.MutationHookOptions<Types.StartCheckListValueForSupportMutation, Types.StartCheckListValueForSupportMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.StartCheckListValueForSupportMutation, Types.StartCheckListValueForSupportMutationVariables>(StartCheckListValueForSupportDocument, options);
      }
export type StartCheckListValueForSupportMutationHookResult = ReturnType<typeof useStartCheckListValueForSupportMutation>;
export type StartCheckListValueForSupportMutationResult = Apollo.MutationResult<Types.StartCheckListValueForSupportMutation>;
export type StartCheckListValueForSupportMutationOptions = Apollo.BaseMutationOptions<Types.StartCheckListValueForSupportMutation, Types.StartCheckListValueForSupportMutationVariables>;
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
export const UpdateCheckListValueStatusSupportDocument = gql`
    mutation UpdateCheckListValueStatusSupport($updateCheckListValueStatusInput: UpdateCheckListValueStatusInput!) @api(name: workspace) {
  updateCheckListValueStatus(
    updateCheckListValueStatusInput: $updateCheckListValueStatusInput
  ) {
    id
  }
}
    `;
export type UpdateCheckListValueStatusSupportMutationFn = Apollo.MutationFunction<Types.UpdateCheckListValueStatusSupportMutation, Types.UpdateCheckListValueStatusSupportMutationVariables>;

/**
 * __useUpdateCheckListValueStatusSupportMutation__
 *
 * To run a mutation, you first call `useUpdateCheckListValueStatusSupportMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCheckListValueStatusSupportMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCheckListValueStatusSupportMutation, { data, loading, error }] = useUpdateCheckListValueStatusSupportMutation({
 *   variables: {
 *      updateCheckListValueStatusInput: // value for 'updateCheckListValueStatusInput'
 *   },
 * });
 */
export function useUpdateCheckListValueStatusSupportMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCheckListValueStatusSupportMutation, Types.UpdateCheckListValueStatusSupportMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCheckListValueStatusSupportMutation, Types.UpdateCheckListValueStatusSupportMutationVariables>(UpdateCheckListValueStatusSupportDocument, options);
      }
export type UpdateCheckListValueStatusSupportMutationHookResult = ReturnType<typeof useUpdateCheckListValueStatusSupportMutation>;
export type UpdateCheckListValueStatusSupportMutationResult = Apollo.MutationResult<Types.UpdateCheckListValueStatusSupportMutation>;
export type UpdateCheckListValueStatusSupportMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCheckListValueStatusSupportMutation, Types.UpdateCheckListValueStatusSupportMutationVariables>;
export const CreateCheckItemValueSupportDocument = gql`
    mutation CreateCheckItemValueSupport($createCheckItemValueInput: CreateCheckItemValueInput!) @api(name: workspace) {
  createCheckItemValue(createCheckItemValueInput: $createCheckItemValueInput) {
    id
    key
    labels
  }
}
    `;
export type CreateCheckItemValueSupportMutationFn = Apollo.MutationFunction<Types.CreateCheckItemValueSupportMutation, Types.CreateCheckItemValueSupportMutationVariables>;

/**
 * __useCreateCheckItemValueSupportMutation__
 *
 * To run a mutation, you first call `useCreateCheckItemValueSupportMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateCheckItemValueSupportMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createCheckItemValueSupportMutation, { data, loading, error }] = useCreateCheckItemValueSupportMutation({
 *   variables: {
 *      createCheckItemValueInput: // value for 'createCheckItemValueInput'
 *   },
 * });
 */
export function useCreateCheckItemValueSupportMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateCheckItemValueSupportMutation, Types.CreateCheckItemValueSupportMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateCheckItemValueSupportMutation, Types.CreateCheckItemValueSupportMutationVariables>(CreateCheckItemValueSupportDocument, options);
      }
export type CreateCheckItemValueSupportMutationHookResult = ReturnType<typeof useCreateCheckItemValueSupportMutation>;
export type CreateCheckItemValueSupportMutationResult = Apollo.MutationResult<Types.CreateCheckItemValueSupportMutation>;
export type CreateCheckItemValueSupportMutationOptions = Apollo.BaseMutationOptions<Types.CreateCheckItemValueSupportMutation, Types.CreateCheckItemValueSupportMutationVariables>;
export const SubTaskMaterialRequestForResourceDocument = gql`
    mutation SubTaskMaterialRequestForResource($subTaskMaterialRequestInputForResource: SubTaskMaterialRequestInputForResource) @api(name: workspace) {
  subTaskMaterialRequestForResource(
    subTaskMaterialRequestInputForResource: $subTaskMaterialRequestInputForResource
  ) {
    id
  }
}
    `;
export type SubTaskMaterialRequestForResourceMutationFn = Apollo.MutationFunction<Types.SubTaskMaterialRequestForResourceMutation, Types.SubTaskMaterialRequestForResourceMutationVariables>;

/**
 * __useSubTaskMaterialRequestForResourceMutation__
 *
 * To run a mutation, you first call `useSubTaskMaterialRequestForResourceMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSubTaskMaterialRequestForResourceMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [subTaskMaterialRequestForResourceMutation, { data, loading, error }] = useSubTaskMaterialRequestForResourceMutation({
 *   variables: {
 *      subTaskMaterialRequestInputForResource: // value for 'subTaskMaterialRequestInputForResource'
 *   },
 * });
 */
export function useSubTaskMaterialRequestForResourceMutation(baseOptions?: Apollo.MutationHookOptions<Types.SubTaskMaterialRequestForResourceMutation, Types.SubTaskMaterialRequestForResourceMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SubTaskMaterialRequestForResourceMutation, Types.SubTaskMaterialRequestForResourceMutationVariables>(SubTaskMaterialRequestForResourceDocument, options);
      }
export type SubTaskMaterialRequestForResourceMutationHookResult = ReturnType<typeof useSubTaskMaterialRequestForResourceMutation>;
export type SubTaskMaterialRequestForResourceMutationResult = Apollo.MutationResult<Types.SubTaskMaterialRequestForResourceMutation>;
export type SubTaskMaterialRequestForResourceMutationOptions = Apollo.BaseMutationOptions<Types.SubTaskMaterialRequestForResourceMutation, Types.SubTaskMaterialRequestForResourceMutationVariables>;
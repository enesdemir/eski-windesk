import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSupportPlanDocument = gql`
    mutation CreateSupportPlan($createSupportInput: CreateWorkSpaceSupportMainInput) @api(name: workspace) {
  createSupportPlan(createSupportInput: $createSupportInput) {
    id
    labels
    key
  }
}
    `;
export type CreateSupportPlanMutationFn = Apollo.MutationFunction<Types.CreateSupportPlanMutation, Types.CreateSupportPlanMutationVariables>;

/**
 * __useCreateSupportPlanMutation__
 *
 * To run a mutation, you first call `useCreateSupportPlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSupportPlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSupportPlanMutation, { data, loading, error }] = useCreateSupportPlanMutation({
 *   variables: {
 *      createSupportInput: // value for 'createSupportInput'
 *   },
 * });
 */
export function useCreateSupportPlanMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSupportPlanMutation, Types.CreateSupportPlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSupportPlanMutation, Types.CreateSupportPlanMutationVariables>(CreateSupportPlanDocument, options);
      }
export type CreateSupportPlanMutationHookResult = ReturnType<typeof useCreateSupportPlanMutation>;
export type CreateSupportPlanMutationResult = Apollo.MutationResult<Types.CreateSupportPlanMutation>;
export type CreateSupportPlanMutationOptions = Apollo.BaseMutationOptions<Types.CreateSupportPlanMutation, Types.CreateSupportPlanMutationVariables>;
export const RollbackSupportPlanCreationDocument = gql`
    mutation RollbackSupportPlanCreation($workSpaceSupportMainId: Int) {
  rollbackSupportPlanCreation(WorkSpaceSupportMainId: $workSpaceSupportMainId) {
    status
    message
  }
}
    `;
export type RollbackSupportPlanCreationMutationFn = Apollo.MutationFunction<Types.RollbackSupportPlanCreationMutation, Types.RollbackSupportPlanCreationMutationVariables>;

/**
 * __useRollbackSupportPlanCreationMutation__
 *
 * To run a mutation, you first call `useRollbackSupportPlanCreationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRollbackSupportPlanCreationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [rollbackSupportPlanCreationMutation, { data, loading, error }] = useRollbackSupportPlanCreationMutation({
 *   variables: {
 *      workSpaceSupportMainId: // value for 'workSpaceSupportMainId'
 *   },
 * });
 */
export function useRollbackSupportPlanCreationMutation(baseOptions?: Apollo.MutationHookOptions<Types.RollbackSupportPlanCreationMutation, Types.RollbackSupportPlanCreationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RollbackSupportPlanCreationMutation, Types.RollbackSupportPlanCreationMutationVariables>(RollbackSupportPlanCreationDocument, options);
      }
export type RollbackSupportPlanCreationMutationHookResult = ReturnType<typeof useRollbackSupportPlanCreationMutation>;
export type RollbackSupportPlanCreationMutationResult = Apollo.MutationResult<Types.RollbackSupportPlanCreationMutation>;
export type RollbackSupportPlanCreationMutationOptions = Apollo.BaseMutationOptions<Types.RollbackSupportPlanCreationMutation, Types.RollbackSupportPlanCreationMutationVariables>;
export const CancelSupportPlansDocument = gql`
    mutation CancelSupportPlans($supportMainIds: [Int]) @api(name: workspace) {
  cancelSupportPlans(supportMainIds: $supportMainIds) {
    status
    message
  }
}
    `;
export type CancelSupportPlansMutationFn = Apollo.MutationFunction<Types.CancelSupportPlansMutation, Types.CancelSupportPlansMutationVariables>;

/**
 * __useCancelSupportPlansMutation__
 *
 * To run a mutation, you first call `useCancelSupportPlansMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCancelSupportPlansMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [cancelSupportPlansMutation, { data, loading, error }] = useCancelSupportPlansMutation({
 *   variables: {
 *      supportMainIds: // value for 'supportMainIds'
 *   },
 * });
 */
export function useCancelSupportPlansMutation(baseOptions?: Apollo.MutationHookOptions<Types.CancelSupportPlansMutation, Types.CancelSupportPlansMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CancelSupportPlansMutation, Types.CancelSupportPlansMutationVariables>(CancelSupportPlansDocument, options);
      }
export type CancelSupportPlansMutationHookResult = ReturnType<typeof useCancelSupportPlansMutation>;
export type CancelSupportPlansMutationResult = Apollo.MutationResult<Types.CancelSupportPlansMutation>;
export type CancelSupportPlansMutationOptions = Apollo.BaseMutationOptions<Types.CancelSupportPlansMutation, Types.CancelSupportPlansMutationVariables>;
export const UpdateSupportPlanDocument = gql`
    mutation UpdateSupportPlan($updateSupportPlanInput: UpdateSupportPlanInput) @api(name: workspace) {
  updateSupportPlan(updateSupportPlanInput: $updateSupportPlanInput) {
    status
    message
  }
}
    `;
export type UpdateSupportPlanMutationFn = Apollo.MutationFunction<Types.UpdateSupportPlanMutation, Types.UpdateSupportPlanMutationVariables>;

/**
 * __useUpdateSupportPlanMutation__
 *
 * To run a mutation, you first call `useUpdateSupportPlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateSupportPlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateSupportPlanMutation, { data, loading, error }] = useUpdateSupportPlanMutation({
 *   variables: {
 *      updateSupportPlanInput: // value for 'updateSupportPlanInput'
 *   },
 * });
 */
export function useUpdateSupportPlanMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateSupportPlanMutation, Types.UpdateSupportPlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateSupportPlanMutation, Types.UpdateSupportPlanMutationVariables>(UpdateSupportPlanDocument, options);
      }
export type UpdateSupportPlanMutationHookResult = ReturnType<typeof useUpdateSupportPlanMutation>;
export type UpdateSupportPlanMutationResult = Apollo.MutationResult<Types.UpdateSupportPlanMutation>;
export type UpdateSupportPlanMutationOptions = Apollo.BaseMutationOptions<Types.UpdateSupportPlanMutation, Types.UpdateSupportPlanMutationVariables>;
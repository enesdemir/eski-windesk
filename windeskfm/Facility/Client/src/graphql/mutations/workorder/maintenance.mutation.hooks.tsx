import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateMaintenancePlanDocument = gql`
    mutation CreateMaintenancePlan($createMaintenanceInput: CreateWorkSpaceMaintenanceMainInput!) @api(name: workspace) {
  createMaintenancePlan(createMaintenanceInput: $createMaintenanceInput) {
    id
    labels
    key
  }
}
    `;
export type CreateMaintenancePlanMutationFn = Apollo.MutationFunction<Types.CreateMaintenancePlanMutation, Types.CreateMaintenancePlanMutationVariables>;

/**
 * __useCreateMaintenancePlanMutation__
 *
 * To run a mutation, you first call `useCreateMaintenancePlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateMaintenancePlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createMaintenancePlanMutation, { data, loading, error }] = useCreateMaintenancePlanMutation({
 *   variables: {
 *      createMaintenanceInput: // value for 'createMaintenanceInput'
 *   },
 * });
 */
export function useCreateMaintenancePlanMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateMaintenancePlanMutation, Types.CreateMaintenancePlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateMaintenancePlanMutation, Types.CreateMaintenancePlanMutationVariables>(CreateMaintenancePlanDocument, options);
      }
export type CreateMaintenancePlanMutationHookResult = ReturnType<typeof useCreateMaintenancePlanMutation>;
export type CreateMaintenancePlanMutationResult = Apollo.MutationResult<Types.CreateMaintenancePlanMutation>;
export type CreateMaintenancePlanMutationOptions = Apollo.BaseMutationOptions<Types.CreateMaintenancePlanMutation, Types.CreateMaintenancePlanMutationVariables>;
export const RollbackMaintenancePlanCreationDocument = gql`
    mutation RollbackMaintenancePlanCreation($workSpaceMaintenanceMainId: Int) @api(name: workspace) {
  rollbackMaintenancePlanCreation(
    WorkSpaceMaintenanceMainId: $workSpaceMaintenanceMainId
  ) {
    message
    status
  }
}
    `;
export type RollbackMaintenancePlanCreationMutationFn = Apollo.MutationFunction<Types.RollbackMaintenancePlanCreationMutation, Types.RollbackMaintenancePlanCreationMutationVariables>;

/**
 * __useRollbackMaintenancePlanCreationMutation__
 *
 * To run a mutation, you first call `useRollbackMaintenancePlanCreationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRollbackMaintenancePlanCreationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [rollbackMaintenancePlanCreationMutation, { data, loading, error }] = useRollbackMaintenancePlanCreationMutation({
 *   variables: {
 *      workSpaceMaintenanceMainId: // value for 'workSpaceMaintenanceMainId'
 *   },
 * });
 */
export function useRollbackMaintenancePlanCreationMutation(baseOptions?: Apollo.MutationHookOptions<Types.RollbackMaintenancePlanCreationMutation, Types.RollbackMaintenancePlanCreationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RollbackMaintenancePlanCreationMutation, Types.RollbackMaintenancePlanCreationMutationVariables>(RollbackMaintenancePlanCreationDocument, options);
      }
export type RollbackMaintenancePlanCreationMutationHookResult = ReturnType<typeof useRollbackMaintenancePlanCreationMutation>;
export type RollbackMaintenancePlanCreationMutationResult = Apollo.MutationResult<Types.RollbackMaintenancePlanCreationMutation>;
export type RollbackMaintenancePlanCreationMutationOptions = Apollo.BaseMutationOptions<Types.RollbackMaintenancePlanCreationMutation, Types.RollbackMaintenancePlanCreationMutationVariables>;
export const CancelMaintenancePlansDocument = gql`
    mutation CancelMaintenancePlans($maintenanceMainIds: [Int]) @api(name: workspace) {
  cancelMaintenancePlans(MaintenanceMainIds: $maintenanceMainIds) {
    status
    message
  }
}
    `;
export type CancelMaintenancePlansMutationFn = Apollo.MutationFunction<Types.CancelMaintenancePlansMutation, Types.CancelMaintenancePlansMutationVariables>;

/**
 * __useCancelMaintenancePlansMutation__
 *
 * To run a mutation, you first call `useCancelMaintenancePlansMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCancelMaintenancePlansMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [cancelMaintenancePlansMutation, { data, loading, error }] = useCancelMaintenancePlansMutation({
 *   variables: {
 *      maintenanceMainIds: // value for 'maintenanceMainIds'
 *   },
 * });
 */
export function useCancelMaintenancePlansMutation(baseOptions?: Apollo.MutationHookOptions<Types.CancelMaintenancePlansMutation, Types.CancelMaintenancePlansMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CancelMaintenancePlansMutation, Types.CancelMaintenancePlansMutationVariables>(CancelMaintenancePlansDocument, options);
      }
export type CancelMaintenancePlansMutationHookResult = ReturnType<typeof useCancelMaintenancePlansMutation>;
export type CancelMaintenancePlansMutationResult = Apollo.MutationResult<Types.CancelMaintenancePlansMutation>;
export type CancelMaintenancePlansMutationOptions = Apollo.BaseMutationOptions<Types.CancelMaintenancePlansMutation, Types.CancelMaintenancePlansMutationVariables>;
export const UpdateMaintenancePlanDocument = gql`
    mutation UpdateMaintenancePlan($updateMaintenancePlanInput: UpdateMaintenancePlanInput) @api(name: workspace) {
  updateMaintenancePlan(updateMaintenancePlanInput: $updateMaintenancePlanInput) {
    status
    message
  }
}
    `;
export type UpdateMaintenancePlanMutationFn = Apollo.MutationFunction<Types.UpdateMaintenancePlanMutation, Types.UpdateMaintenancePlanMutationVariables>;

/**
 * __useUpdateMaintenancePlanMutation__
 *
 * To run a mutation, you first call `useUpdateMaintenancePlanMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateMaintenancePlanMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateMaintenancePlanMutation, { data, loading, error }] = useUpdateMaintenancePlanMutation({
 *   variables: {
 *      updateMaintenancePlanInput: // value for 'updateMaintenancePlanInput'
 *   },
 * });
 */
export function useUpdateMaintenancePlanMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateMaintenancePlanMutation, Types.UpdateMaintenancePlanMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateMaintenancePlanMutation, Types.UpdateMaintenancePlanMutationVariables>(UpdateMaintenancePlanDocument, options);
      }
export type UpdateMaintenancePlanMutationHookResult = ReturnType<typeof useUpdateMaintenancePlanMutation>;
export type UpdateMaintenancePlanMutationResult = Apollo.MutationResult<Types.UpdateMaintenancePlanMutation>;
export type UpdateMaintenancePlanMutationOptions = Apollo.BaseMutationOptions<Types.UpdateMaintenancePlanMutation, Types.UpdateMaintenancePlanMutationVariables>;
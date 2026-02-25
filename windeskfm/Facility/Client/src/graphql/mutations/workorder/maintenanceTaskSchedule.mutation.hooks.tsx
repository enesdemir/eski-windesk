import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const RescheduleMaintenanceTaskDocument = gql`
    mutation RescheduleMaintenanceTask($rescheduleMaintenanceTaskInputs: RescheduleMaintenanceTaskInputs) @api(name: workspace) {
  rescheduleMaintenanceTask(
    rescheduleMaintenanceTaskInputs: $rescheduleMaintenanceTaskInputs
  ) {
    message
    status
  }
}
    `;
export type RescheduleMaintenanceTaskMutationFn = Apollo.MutationFunction<Types.RescheduleMaintenanceTaskMutation, Types.RescheduleMaintenanceTaskMutationVariables>;

/**
 * __useRescheduleMaintenanceTaskMutation__
 *
 * To run a mutation, you first call `useRescheduleMaintenanceTaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRescheduleMaintenanceTaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [rescheduleMaintenanceTaskMutation, { data, loading, error }] = useRescheduleMaintenanceTaskMutation({
 *   variables: {
 *      rescheduleMaintenanceTaskInputs: // value for 'rescheduleMaintenanceTaskInputs'
 *   },
 * });
 */
export function useRescheduleMaintenanceTaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.RescheduleMaintenanceTaskMutation, Types.RescheduleMaintenanceTaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RescheduleMaintenanceTaskMutation, Types.RescheduleMaintenanceTaskMutationVariables>(RescheduleMaintenanceTaskDocument, options);
      }
export type RescheduleMaintenanceTaskMutationHookResult = ReturnType<typeof useRescheduleMaintenanceTaskMutation>;
export type RescheduleMaintenanceTaskMutationResult = Apollo.MutationResult<Types.RescheduleMaintenanceTaskMutation>;
export type RescheduleMaintenanceTaskMutationOptions = Apollo.BaseMutationOptions<Types.RescheduleMaintenanceTaskMutation, Types.RescheduleMaintenanceTaskMutationVariables>;
export const CancelATaskSchedulerDocument = gql`
    mutation CancelATaskScheduler($schedulerId: Int) @api(name: workspace) {
  cancelATaskScheduler(schedulerId: $schedulerId) {
    message
    status
  }
}
    `;
export type CancelATaskSchedulerMutationFn = Apollo.MutationFunction<Types.CancelATaskSchedulerMutation, Types.CancelATaskSchedulerMutationVariables>;

/**
 * __useCancelATaskSchedulerMutation__
 *
 * To run a mutation, you first call `useCancelATaskSchedulerMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCancelATaskSchedulerMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [cancelATaskSchedulerMutation, { data, loading, error }] = useCancelATaskSchedulerMutation({
 *   variables: {
 *      schedulerId: // value for 'schedulerId'
 *   },
 * });
 */
export function useCancelATaskSchedulerMutation(baseOptions?: Apollo.MutationHookOptions<Types.CancelATaskSchedulerMutation, Types.CancelATaskSchedulerMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CancelATaskSchedulerMutation, Types.CancelATaskSchedulerMutationVariables>(CancelATaskSchedulerDocument, options);
      }
export type CancelATaskSchedulerMutationHookResult = ReturnType<typeof useCancelATaskSchedulerMutation>;
export type CancelATaskSchedulerMutationResult = Apollo.MutationResult<Types.CancelATaskSchedulerMutation>;
export type CancelATaskSchedulerMutationOptions = Apollo.BaseMutationOptions<Types.CancelATaskSchedulerMutation, Types.CancelATaskSchedulerMutationVariables>;
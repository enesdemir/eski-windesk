import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CancelASupportTaskSchedulerDocument = gql`
    mutation CancelASupportTaskScheduler($schedulerId: Int) @api(name: workspace) {
  cancelASupportTaskScheduler(schedulerId: $schedulerId) {
    message
    status
  }
}
    `;
export type CancelASupportTaskSchedulerMutationFn = Apollo.MutationFunction<Types.CancelASupportTaskSchedulerMutation, Types.CancelASupportTaskSchedulerMutationVariables>;

/**
 * __useCancelASupportTaskSchedulerMutation__
 *
 * To run a mutation, you first call `useCancelASupportTaskSchedulerMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCancelASupportTaskSchedulerMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [cancelASupportTaskSchedulerMutation, { data, loading, error }] = useCancelASupportTaskSchedulerMutation({
 *   variables: {
 *      schedulerId: // value for 'schedulerId'
 *   },
 * });
 */
export function useCancelASupportTaskSchedulerMutation(baseOptions?: Apollo.MutationHookOptions<Types.CancelASupportTaskSchedulerMutation, Types.CancelASupportTaskSchedulerMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CancelASupportTaskSchedulerMutation, Types.CancelASupportTaskSchedulerMutationVariables>(CancelASupportTaskSchedulerDocument, options);
      }
export type CancelASupportTaskSchedulerMutationHookResult = ReturnType<typeof useCancelASupportTaskSchedulerMutation>;
export type CancelASupportTaskSchedulerMutationResult = Apollo.MutationResult<Types.CancelASupportTaskSchedulerMutation>;
export type CancelASupportTaskSchedulerMutationOptions = Apollo.BaseMutationOptions<Types.CancelASupportTaskSchedulerMutation, Types.CancelASupportTaskSchedulerMutationVariables>;
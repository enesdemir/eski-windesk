import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const RescheduleSupportTaskDocument = gql`
    mutation RescheduleSupportTask($rescheduleSupportTaskInputs: RescheduleSupportTaskInputs) @api(name: workspace) {
  rescheduleSupportTask(rescheduleSupportTaskInputs: $rescheduleSupportTaskInputs) {
    message
    status
  }
}
    `;
export type RescheduleSupportTaskMutationFn = Apollo.MutationFunction<Types.RescheduleSupportTaskMutation, Types.RescheduleSupportTaskMutationVariables>;

/**
 * __useRescheduleSupportTaskMutation__
 *
 * To run a mutation, you first call `useRescheduleSupportTaskMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useRescheduleSupportTaskMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [rescheduleSupportTaskMutation, { data, loading, error }] = useRescheduleSupportTaskMutation({
 *   variables: {
 *      rescheduleSupportTaskInputs: // value for 'rescheduleSupportTaskInputs'
 *   },
 * });
 */
export function useRescheduleSupportTaskMutation(baseOptions?: Apollo.MutationHookOptions<Types.RescheduleSupportTaskMutation, Types.RescheduleSupportTaskMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.RescheduleSupportTaskMutation, Types.RescheduleSupportTaskMutationVariables>(RescheduleSupportTaskDocument, options);
      }
export type RescheduleSupportTaskMutationHookResult = ReturnType<typeof useRescheduleSupportTaskMutation>;
export type RescheduleSupportTaskMutationResult = Apollo.MutationResult<Types.RescheduleSupportTaskMutation>;
export type RescheduleSupportTaskMutationOptions = Apollo.BaseMutationOptions<Types.RescheduleSupportTaskMutation, Types.RescheduleSupportTaskMutationVariables>;
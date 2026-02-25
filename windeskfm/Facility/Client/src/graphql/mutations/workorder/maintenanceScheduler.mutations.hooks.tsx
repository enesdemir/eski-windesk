import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateSchedulerDocument = gql`
    mutation CreateScheduler($createSchedulerInput: CreateSchedulerInput!) @api(name: workspace) {
  createScheduler(createSchedulerInput: $createSchedulerInput) {
    properties {
      name
    }
    id
    labels
  }
}
    `;
export type CreateSchedulerMutationFn = Apollo.MutationFunction<Types.CreateSchedulerMutation, Types.CreateSchedulerMutationVariables>;

/**
 * __useCreateSchedulerMutation__
 *
 * To run a mutation, you first call `useCreateSchedulerMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateSchedulerMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createSchedulerMutation, { data, loading, error }] = useCreateSchedulerMutation({
 *   variables: {
 *      createSchedulerInput: // value for 'createSchedulerInput'
 *   },
 * });
 */
export function useCreateSchedulerMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateSchedulerMutation, Types.CreateSchedulerMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateSchedulerMutation, Types.CreateSchedulerMutationVariables>(CreateSchedulerDocument, options);
      }
export type CreateSchedulerMutationHookResult = ReturnType<typeof useCreateSchedulerMutation>;
export type CreateSchedulerMutationResult = Apollo.MutationResult<Types.CreateSchedulerMutation>;
export type CreateSchedulerMutationOptions = Apollo.BaseMutationOptions<Types.CreateSchedulerMutation, Types.CreateSchedulerMutationVariables>;
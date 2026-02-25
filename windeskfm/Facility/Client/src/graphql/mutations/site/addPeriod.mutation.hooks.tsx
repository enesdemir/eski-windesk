import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreatePeriodDocument = gql`
    mutation CreatePeriod($input: CreatePeriodInput) @api(name: site) {
  createPeriod(input: $input) {
    __typename
    data {
      name
      spaceKey
      periodType
      startDate
      subNo
    }
  }
}
    `;
export type CreatePeriodMutationFn = Apollo.MutationFunction<Types.CreatePeriodMutation, Types.CreatePeriodMutationVariables>;

/**
 * __useCreatePeriodMutation__
 *
 * To run a mutation, you first call `useCreatePeriodMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePeriodMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPeriodMutation, { data, loading, error }] = useCreatePeriodMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreatePeriodMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreatePeriodMutation, Types.CreatePeriodMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreatePeriodMutation, Types.CreatePeriodMutationVariables>(CreatePeriodDocument, options);
      }
export type CreatePeriodMutationHookResult = ReturnType<typeof useCreatePeriodMutation>;
export type CreatePeriodMutationResult = Apollo.MutationResult<Types.CreatePeriodMutation>;
export type CreatePeriodMutationOptions = Apollo.BaseMutationOptions<Types.CreatePeriodMutation, Types.CreatePeriodMutationVariables>;
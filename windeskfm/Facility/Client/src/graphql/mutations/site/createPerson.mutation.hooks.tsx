import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreatePersonDocument = gql`
    mutation CreatePerson($input: CreatePersonInput) @api(name: site) {
  createPerson(input: $input) {
    __typename
    data {
      TCKN
      lastName
      firstName
      periodUid
      phone
    }
  }
}
    `;
export type CreatePersonMutationFn = Apollo.MutationFunction<Types.CreatePersonMutation, Types.CreatePersonMutationVariables>;

/**
 * __useCreatePersonMutation__
 *
 * To run a mutation, you first call `useCreatePersonMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreatePersonMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createPersonMutation, { data, loading, error }] = useCreatePersonMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreatePersonMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreatePersonMutation, Types.CreatePersonMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreatePersonMutation, Types.CreatePersonMutationVariables>(CreatePersonDocument, options);
      }
export type CreatePersonMutationHookResult = ReturnType<typeof useCreatePersonMutation>;
export type CreatePersonMutationResult = Apollo.MutationResult<Types.CreatePersonMutation>;
export type CreatePersonMutationOptions = Apollo.BaseMutationOptions<Types.CreatePersonMutation, Types.CreatePersonMutationVariables>;
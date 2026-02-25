import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateAddressesDocument = gql`
    mutation CreateAddresses($input: [AddressCreateInput!]!) @api(name: generalSite) {
  createAddresses(input: $input) {
    __typename
  }
}
    `;
export type CreateAddressesMutationFn = Apollo.MutationFunction<Types.CreateAddressesMutation, Types.CreateAddressesMutationVariables>;

/**
 * __useCreateAddressesMutation__
 *
 * To run a mutation, you first call `useCreateAddressesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateAddressesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createAddressesMutation, { data, loading, error }] = useCreateAddressesMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateAddressesMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateAddressesMutation, Types.CreateAddressesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateAddressesMutation, Types.CreateAddressesMutationVariables>(CreateAddressesDocument, options);
      }
export type CreateAddressesMutationHookResult = ReturnType<typeof useCreateAddressesMutation>;
export type CreateAddressesMutationResult = Apollo.MutationResult<Types.CreateAddressesMutation>;
export type CreateAddressesMutationOptions = Apollo.BaseMutationOptions<Types.CreateAddressesMutation, Types.CreateAddressesMutationVariables>;
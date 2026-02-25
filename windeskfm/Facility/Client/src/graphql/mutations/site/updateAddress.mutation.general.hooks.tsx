import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateAddressesDocument = gql`
    mutation UpdateAddresses($where: AddressWhere, $update: AddressUpdateInput) @api(name: generalSite) {
  updateAddresses(where: $where, update: $update) {
    __typename
  }
}
    `;
export type UpdateAddressesMutationFn = Apollo.MutationFunction<Types.UpdateAddressesMutation, Types.UpdateAddressesMutationVariables>;

/**
 * __useUpdateAddressesMutation__
 *
 * To run a mutation, you first call `useUpdateAddressesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateAddressesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateAddressesMutation, { data, loading, error }] = useUpdateAddressesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateAddressesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateAddressesMutation, Types.UpdateAddressesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateAddressesMutation, Types.UpdateAddressesMutationVariables>(UpdateAddressesDocument, options);
      }
export type UpdateAddressesMutationHookResult = ReturnType<typeof useUpdateAddressesMutation>;
export type UpdateAddressesMutationResult = Apollo.MutationResult<Types.UpdateAddressesMutation>;
export type UpdateAddressesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateAddressesMutation, Types.UpdateAddressesMutationVariables>;
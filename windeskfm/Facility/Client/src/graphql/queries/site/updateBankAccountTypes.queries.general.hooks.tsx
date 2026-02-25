import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateBankAccountTypesDocument = gql`
    mutation UpdateBankAccountTypes($where: BankAccountTypeWhere, $update: BankAccountTypeUpdateInput) @api(name: generalSite) {
  updateBankAccountTypes(where: $where, update: $update) {
    bankAccountTypes {
      name
      uid
    }
  }
}
    `;
export type UpdateBankAccountTypesMutationFn = Apollo.MutationFunction<Types.UpdateBankAccountTypesMutation, Types.UpdateBankAccountTypesMutationVariables>;

/**
 * __useUpdateBankAccountTypesMutation__
 *
 * To run a mutation, you first call `useUpdateBankAccountTypesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBankAccountTypesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBankAccountTypesMutation, { data, loading, error }] = useUpdateBankAccountTypesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateBankAccountTypesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateBankAccountTypesMutation, Types.UpdateBankAccountTypesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateBankAccountTypesMutation, Types.UpdateBankAccountTypesMutationVariables>(UpdateBankAccountTypesDocument, options);
      }
export type UpdateBankAccountTypesMutationHookResult = ReturnType<typeof useUpdateBankAccountTypesMutation>;
export type UpdateBankAccountTypesMutationResult = Apollo.MutationResult<Types.UpdateBankAccountTypesMutation>;
export type UpdateBankAccountTypesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateBankAccountTypesMutation, Types.UpdateBankAccountTypesMutationVariables>;
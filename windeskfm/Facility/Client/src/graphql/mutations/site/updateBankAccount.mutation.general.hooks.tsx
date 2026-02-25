import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateBankAccountDocument = gql`
    mutation UpdateBankAccount($where: BankAccountWhere, $update: BankAccountUpdateInput) @api(name: generalSite) {
  updateBankAccounts(where: $where, update: $update) {
    bankAccounts {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      accountName
      accountNumber
      iban
      bankName
      branchCity
      branchName
      branchCode
      openingDate
      closingDate
      faxAddress
      BankAccountType {
        uid
        isDeleted
        name
      }
    }
  }
}
    `;
export type UpdateBankAccountMutationFn = Apollo.MutationFunction<Types.UpdateBankAccountMutation, Types.UpdateBankAccountMutationVariables>;

/**
 * __useUpdateBankAccountMutation__
 *
 * To run a mutation, you first call `useUpdateBankAccountMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBankAccountMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBankAccountMutation, { data, loading, error }] = useUpdateBankAccountMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateBankAccountMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateBankAccountMutation, Types.UpdateBankAccountMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateBankAccountMutation, Types.UpdateBankAccountMutationVariables>(UpdateBankAccountDocument, options);
      }
export type UpdateBankAccountMutationHookResult = ReturnType<typeof useUpdateBankAccountMutation>;
export type UpdateBankAccountMutationResult = Apollo.MutationResult<Types.UpdateBankAccountMutation>;
export type UpdateBankAccountMutationOptions = Apollo.BaseMutationOptions<Types.UpdateBankAccountMutation, Types.UpdateBankAccountMutationVariables>;
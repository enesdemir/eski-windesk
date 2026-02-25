import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateTransactionsDocument = gql`
    mutation UpdateTransactions($where: TransactionWhere, $update: TransactionUpdateInput) @api(name: generalSite) {
  updateTransactions(where: $where, update: $update) {
    transactions {
      isDeleted
      uid
      logoId
      transferDate
      advanceClosingDuration
      sitePersonnelTransactionLimit
      siteBankNumber
      cashRegister
      paymentManagement
      dailyBankDebtData
      expenseApprovalProcess
      defaultSalaryBankAccount {
        uid
      }
      paymentBankAccount {
        uid
      }
    }
  }
}
    `;
export type UpdateTransactionsMutationFn = Apollo.MutationFunction<Types.UpdateTransactionsMutation, Types.UpdateTransactionsMutationVariables>;

/**
 * __useUpdateTransactionsMutation__
 *
 * To run a mutation, you first call `useUpdateTransactionsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateTransactionsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateTransactionsMutation, { data, loading, error }] = useUpdateTransactionsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateTransactionsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateTransactionsMutation, Types.UpdateTransactionsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateTransactionsMutation, Types.UpdateTransactionsMutationVariables>(UpdateTransactionsDocument, options);
      }
export type UpdateTransactionsMutationHookResult = ReturnType<typeof useUpdateTransactionsMutation>;
export type UpdateTransactionsMutationResult = Apollo.MutationResult<Types.UpdateTransactionsMutation>;
export type UpdateTransactionsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateTransactionsMutation, Types.UpdateTransactionsMutationVariables>;
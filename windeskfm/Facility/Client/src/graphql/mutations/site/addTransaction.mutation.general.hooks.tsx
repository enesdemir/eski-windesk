import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateTransactionsDocument = gql`
    mutation CreateTransactions($input: [TransactionCreateInput!]!) @api(name: generalSite) {
  createTransactions(input: $input) {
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
export type CreateTransactionsMutationFn = Apollo.MutationFunction<Types.CreateTransactionsMutation, Types.CreateTransactionsMutationVariables>;

/**
 * __useCreateTransactionsMutation__
 *
 * To run a mutation, you first call `useCreateTransactionsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateTransactionsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createTransactionsMutation, { data, loading, error }] = useCreateTransactionsMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateTransactionsMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateTransactionsMutation, Types.CreateTransactionsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateTransactionsMutation, Types.CreateTransactionsMutationVariables>(CreateTransactionsDocument, options);
      }
export type CreateTransactionsMutationHookResult = ReturnType<typeof useCreateTransactionsMutation>;
export type CreateTransactionsMutationResult = Apollo.MutationResult<Types.CreateTransactionsMutation>;
export type CreateTransactionsMutationOptions = Apollo.BaseMutationOptions<Types.CreateTransactionsMutation, Types.CreateTransactionsMutationVariables>;
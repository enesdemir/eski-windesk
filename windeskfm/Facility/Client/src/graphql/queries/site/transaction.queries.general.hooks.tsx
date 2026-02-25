import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const TransactionsDocument = gql`
    query Transactions($where: TransactionWhere) @api(name: generalSite) @api(name: generalSite) {
  transactions(where: $where) {
    uid
    isDeleted
    advanceClosingDuration
    transferDate
    logoId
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
    `;

/**
 * __useTransactionsQuery__
 *
 * To run a query within a React component, call `useTransactionsQuery` and pass it any options that fit your needs.
 * When your component renders, `useTransactionsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTransactionsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useTransactionsQuery(baseOptions?: Apollo.QueryHookOptions<Types.TransactionsQuery, Types.TransactionsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TransactionsQuery, Types.TransactionsQueryVariables>(TransactionsDocument, options);
      }
export function useTransactionsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TransactionsQuery, Types.TransactionsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TransactionsQuery, Types.TransactionsQueryVariables>(TransactionsDocument, options);
        }
export type TransactionsQueryHookResult = ReturnType<typeof useTransactionsQuery>;
export type TransactionsLazyQueryHookResult = ReturnType<typeof useTransactionsLazyQuery>;
export type TransactionsQueryResult = Apollo.QueryResult<Types.TransactionsQuery, Types.TransactionsQueryVariables>;
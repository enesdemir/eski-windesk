import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetBankAccountsDocument = gql`
    query GetBankAccounts($where: BankAccountWhere) @api(name: generalSite) {
  bankAccounts(where: $where) {
    uid
    iban
    accountName
    accountNumber
    isDeleted
    bankName
    branchCity
    branchName
    branchCode
    openingDate
    closingDate
    faxAddress
    posType
    transactionFee
    blockedDays
    merchantNumber
    BankAccountType {
      name
      uid
    }
  }
}
    `;

/**
 * __useGetBankAccountsQuery__
 *
 * To run a query within a React component, call `useGetBankAccountsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBankAccountsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBankAccountsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useGetBankAccountsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetBankAccountsQuery, Types.GetBankAccountsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetBankAccountsQuery, Types.GetBankAccountsQueryVariables>(GetBankAccountsDocument, options);
      }
export function useGetBankAccountsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetBankAccountsQuery, Types.GetBankAccountsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetBankAccountsQuery, Types.GetBankAccountsQueryVariables>(GetBankAccountsDocument, options);
        }
export type GetBankAccountsQueryHookResult = ReturnType<typeof useGetBankAccountsQuery>;
export type GetBankAccountsLazyQueryHookResult = ReturnType<typeof useGetBankAccountsLazyQuery>;
export type GetBankAccountsQueryResult = Apollo.QueryResult<Types.GetBankAccountsQuery, Types.GetBankAccountsQueryVariables>;
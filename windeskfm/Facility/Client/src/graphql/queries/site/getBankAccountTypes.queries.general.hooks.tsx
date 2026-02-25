import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetBankAccountTypesDocument = gql`
    query GetBankAccountTypes($where: BankAccountTypeWhere, $options: BankAccountTypeOptions) @api(name: generalSite) {
  bankAccountTypes(where: $where, options: $options) {
    name
    uid
    description
  }
  bankAccountTypesConnection {
    totalCount
  }
}
    `;

/**
 * __useGetBankAccountTypesQuery__
 *
 * To run a query within a React component, call `useGetBankAccountTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetBankAccountTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetBankAccountTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useGetBankAccountTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetBankAccountTypesQuery, Types.GetBankAccountTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetBankAccountTypesQuery, Types.GetBankAccountTypesQueryVariables>(GetBankAccountTypesDocument, options);
      }
export function useGetBankAccountTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetBankAccountTypesQuery, Types.GetBankAccountTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetBankAccountTypesQuery, Types.GetBankAccountTypesQueryVariables>(GetBankAccountTypesDocument, options);
        }
export type GetBankAccountTypesQueryHookResult = ReturnType<typeof useGetBankAccountTypesQuery>;
export type GetBankAccountTypesLazyQueryHookResult = ReturnType<typeof useGetBankAccountTypesLazyQuery>;
export type GetBankAccountTypesQueryResult = Apollo.QueryResult<Types.GetBankAccountTypesQuery, Types.GetBankAccountTypesQueryVariables>;
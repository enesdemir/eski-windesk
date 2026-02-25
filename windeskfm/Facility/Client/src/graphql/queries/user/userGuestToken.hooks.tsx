import * as Types from '../../types/user.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetSupersetTokenDocument = gql`
    query GetSupersetToken($getSupersetTokenInput: GetSupersetTokenInput) @api(name: user) {
  GetSupersetToken(getSupersetTokenInput: $getSupersetTokenInput) {
    token
  }
}
    `;

/**
 * __useGetSupersetTokenQuery__
 *
 * To run a query within a React component, call `useGetSupersetTokenQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSupersetTokenQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSupersetTokenQuery({
 *   variables: {
 *      getSupersetTokenInput: // value for 'getSupersetTokenInput'
 *   },
 * });
 */
export function useGetSupersetTokenQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSupersetTokenQuery, Types.GetSupersetTokenQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSupersetTokenQuery, Types.GetSupersetTokenQueryVariables>(GetSupersetTokenDocument, options);
      }
export function useGetSupersetTokenLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSupersetTokenQuery, Types.GetSupersetTokenQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSupersetTokenQuery, Types.GetSupersetTokenQueryVariables>(GetSupersetTokenDocument, options);
        }
export type GetSupersetTokenQueryHookResult = ReturnType<typeof useGetSupersetTokenQuery>;
export type GetSupersetTokenLazyQueryHookResult = ReturnType<typeof useGetSupersetTokenLazyQuery>;
export type GetSupersetTokenQueryResult = Apollo.QueryResult<Types.GetSupersetTokenQuery, Types.GetSupersetTokenQueryVariables>;
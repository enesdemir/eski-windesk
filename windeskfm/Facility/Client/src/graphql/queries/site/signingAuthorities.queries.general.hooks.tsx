import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SigningAuthoritiesDocument = gql`
    query SigningAuthorities($where: SigningAuthoritiesWhere, $options: VirtualEmployeeUserOptions) @api(name: generalSite) {
  signingAuthorities(where: $where) {
    VirtualEmployeeUsers(options: $options) {
      email
      firstName
      isDeleted
      lastName
      name
      phone
      realm
      referenceId
      tag
      uid
    }
    authorities
    uid
  }
}
    `;

/**
 * __useSigningAuthoritiesQuery__
 *
 * To run a query within a React component, call `useSigningAuthoritiesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSigningAuthoritiesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSigningAuthoritiesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useSigningAuthoritiesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SigningAuthoritiesQuery, Types.SigningAuthoritiesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SigningAuthoritiesQuery, Types.SigningAuthoritiesQueryVariables>(SigningAuthoritiesDocument, options);
      }
export function useSigningAuthoritiesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SigningAuthoritiesQuery, Types.SigningAuthoritiesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SigningAuthoritiesQuery, Types.SigningAuthoritiesQueryVariables>(SigningAuthoritiesDocument, options);
        }
export type SigningAuthoritiesQueryHookResult = ReturnType<typeof useSigningAuthoritiesQuery>;
export type SigningAuthoritiesLazyQueryHookResult = ReturnType<typeof useSigningAuthoritiesLazyQuery>;
export type SigningAuthoritiesQueryResult = Apollo.QueryResult<Types.SigningAuthoritiesQuery, Types.SigningAuthoritiesQueryVariables>;
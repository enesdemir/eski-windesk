import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const BoardMembersDocument = gql`
    query BoardMembers($where: BoardMembersWhere, $options: BoardMembersOptions) @api(name: generalSite) {
  boardMembers(where: $where, options: $options) {
    VirtualEmployeeUsers {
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
    uid
    isDeleted
  }
}
    `;

/**
 * __useBoardMembersQuery__
 *
 * To run a query within a React component, call `useBoardMembersQuery` and pass it any options that fit your needs.
 * When your component renders, `useBoardMembersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBoardMembersQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useBoardMembersQuery(baseOptions?: Apollo.QueryHookOptions<Types.BoardMembersQuery, Types.BoardMembersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.BoardMembersQuery, Types.BoardMembersQueryVariables>(BoardMembersDocument, options);
      }
export function useBoardMembersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.BoardMembersQuery, Types.BoardMembersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.BoardMembersQuery, Types.BoardMembersQueryVariables>(BoardMembersDocument, options);
        }
export type BoardMembersQueryHookResult = ReturnType<typeof useBoardMembersQuery>;
export type BoardMembersLazyQueryHookResult = ReturnType<typeof useBoardMembersLazyQuery>;
export type BoardMembersQueryResult = Apollo.QueryResult<Types.BoardMembersQuery, Types.BoardMembersQueryVariables>;
export const CentralPersonnelAuthoritiesDocument = gql`
    query CentralPersonnelAuthorities($where: CentralPersonnelAuthoritiesWhere, $options: CentralPersonnelAuthoritiesOptions) @api(name: generalSite) {
  centralPersonnelAuthorities(where: $where, options: $options) {
    VirtualEmployeeUsers {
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
    uid
    isDeleted
  }
}
    `;

/**
 * __useCentralPersonnelAuthoritiesQuery__
 *
 * To run a query within a React component, call `useCentralPersonnelAuthoritiesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCentralPersonnelAuthoritiesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCentralPersonnelAuthoritiesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useCentralPersonnelAuthoritiesQuery(baseOptions?: Apollo.QueryHookOptions<Types.CentralPersonnelAuthoritiesQuery, Types.CentralPersonnelAuthoritiesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CentralPersonnelAuthoritiesQuery, Types.CentralPersonnelAuthoritiesQueryVariables>(CentralPersonnelAuthoritiesDocument, options);
      }
export function useCentralPersonnelAuthoritiesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CentralPersonnelAuthoritiesQuery, Types.CentralPersonnelAuthoritiesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CentralPersonnelAuthoritiesQuery, Types.CentralPersonnelAuthoritiesQueryVariables>(CentralPersonnelAuthoritiesDocument, options);
        }
export type CentralPersonnelAuthoritiesQueryHookResult = ReturnType<typeof useCentralPersonnelAuthoritiesQuery>;
export type CentralPersonnelAuthoritiesLazyQueryHookResult = ReturnType<typeof useCentralPersonnelAuthoritiesLazyQuery>;
export type CentralPersonnelAuthoritiesQueryResult = Apollo.QueryResult<Types.CentralPersonnelAuthoritiesQuery, Types.CentralPersonnelAuthoritiesQueryVariables>;
export const SitePersonnelsDocument = gql`
    query SitePersonnels($where: SitePersonnelWhere, $options: SitePersonnelOptions) @api(name: generalSite) {
  sitePersonnels(where: $where, options: $options) {
    VirtualEmployeeUsers {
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
    uid
    isDeleted
  }
}
    `;

/**
 * __useSitePersonnelsQuery__
 *
 * To run a query within a React component, call `useSitePersonnelsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSitePersonnelsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSitePersonnelsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useSitePersonnelsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SitePersonnelsQuery, Types.SitePersonnelsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SitePersonnelsQuery, Types.SitePersonnelsQueryVariables>(SitePersonnelsDocument, options);
      }
export function useSitePersonnelsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SitePersonnelsQuery, Types.SitePersonnelsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SitePersonnelsQuery, Types.SitePersonnelsQueryVariables>(SitePersonnelsDocument, options);
        }
export type SitePersonnelsQueryHookResult = ReturnType<typeof useSitePersonnelsQuery>;
export type SitePersonnelsLazyQueryHookResult = ReturnType<typeof useSitePersonnelsLazyQuery>;
export type SitePersonnelsQueryResult = Apollo.QueryResult<Types.SitePersonnelsQuery, Types.SitePersonnelsQueryVariables>;
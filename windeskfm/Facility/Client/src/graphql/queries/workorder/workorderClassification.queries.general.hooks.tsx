import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WoCategoriesDocument = gql`
    query WoCategories($where: WoCategoryWhere) @api(name: generalWorkspace) {
  woCategories(where: $where) {
    key
    name
    id
    code
    language
  }
}
    `;

/**
 * __useWoCategoriesQuery__
 *
 * To run a query within a React component, call `useWoCategoriesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWoCategoriesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWoCategoriesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useWoCategoriesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WoCategoriesQuery, Types.WoCategoriesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WoCategoriesQuery, Types.WoCategoriesQueryVariables>(WoCategoriesDocument, options);
      }
export function useWoCategoriesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WoCategoriesQuery, Types.WoCategoriesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WoCategoriesQuery, Types.WoCategoriesQueryVariables>(WoCategoriesDocument, options);
        }
export type WoCategoriesQueryHookResult = ReturnType<typeof useWoCategoriesQuery>;
export type WoCategoriesLazyQueryHookResult = ReturnType<typeof useWoCategoriesLazyQuery>;
export type WoCategoriesQueryResult = Apollo.QueryResult<Types.WoCategoriesQuery, Types.WoCategoriesQueryVariables>;
export const IssueRequestTypesDocument = gql`
    query IssueRequestTypes($where: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  issueRequestTypes(where: $where) {
    id
    name
    code
    key
    parentOfIssueRequestType {
      id
      name
      code
      key
      parentOfIssueRequestType {
        id
        name
        code
        key
        parentOfIssueRequestType {
          id
          name
          code
          key
        }
      }
    }
  }
}
    `;

/**
 * __useIssueRequestTypesQuery__
 *
 * To run a query within a React component, call `useIssueRequestTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useIssueRequestTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useIssueRequestTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useIssueRequestTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.IssueRequestTypesQuery, Types.IssueRequestTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.IssueRequestTypesQuery, Types.IssueRequestTypesQueryVariables>(IssueRequestTypesDocument, options);
      }
export function useIssueRequestTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.IssueRequestTypesQuery, Types.IssueRequestTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.IssueRequestTypesQuery, Types.IssueRequestTypesQueryVariables>(IssueRequestTypesDocument, options);
        }
export type IssueRequestTypesQueryHookResult = ReturnType<typeof useIssueRequestTypesQuery>;
export type IssueRequestTypesLazyQueryHookResult = ReturnType<typeof useIssueRequestTypesLazyQuery>;
export type IssueRequestTypesQueryResult = Apollo.QueryResult<Types.IssueRequestTypesQuery, Types.IssueRequestTypesQueryVariables>;
export const GetRootCausesOfIssueRequestTypeDocument = gql`
    query GetRootCausesOfIssueRequestType($where: IssueRequestTypeRootCausesConnectionWhere, $issueRequestTypesWhere2: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  issueRequestTypes(where: $issueRequestTypesWhere2) {
    code
    id
    key
    rootCausesConnection(where: $where) {
      edges {
        node {
          key
          name
          code
          id
        }
      }
    }
  }
}
    `;

/**
 * __useGetRootCausesOfIssueRequestTypeQuery__
 *
 * To run a query within a React component, call `useGetRootCausesOfIssueRequestTypeQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetRootCausesOfIssueRequestTypeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetRootCausesOfIssueRequestTypeQuery({
 *   variables: {
 *      where: // value for 'where'
 *      issueRequestTypesWhere2: // value for 'issueRequestTypesWhere2'
 *   },
 * });
 */
export function useGetRootCausesOfIssueRequestTypeQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetRootCausesOfIssueRequestTypeQuery, Types.GetRootCausesOfIssueRequestTypeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetRootCausesOfIssueRequestTypeQuery, Types.GetRootCausesOfIssueRequestTypeQueryVariables>(GetRootCausesOfIssueRequestTypeDocument, options);
      }
export function useGetRootCausesOfIssueRequestTypeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetRootCausesOfIssueRequestTypeQuery, Types.GetRootCausesOfIssueRequestTypeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetRootCausesOfIssueRequestTypeQuery, Types.GetRootCausesOfIssueRequestTypeQueryVariables>(GetRootCausesOfIssueRequestTypeDocument, options);
        }
export type GetRootCausesOfIssueRequestTypeQueryHookResult = ReturnType<typeof useGetRootCausesOfIssueRequestTypeQuery>;
export type GetRootCausesOfIssueRequestTypeLazyQueryHookResult = ReturnType<typeof useGetRootCausesOfIssueRequestTypeLazyQuery>;
export type GetRootCausesOfIssueRequestTypeQueryResult = Apollo.QueryResult<Types.GetRootCausesOfIssueRequestTypeQuery, Types.GetRootCausesOfIssueRequestTypeQueryVariables>;
export const AllIssueRequestTypesDocument = gql`
    query AllIssueRequestTypes($where: IssueRequestTypeWhere) @api(name: generalWorkspace) {
  issueRequestTypes(where: $where) {
    key
    id
    name
    tag
    code
    description
  }
}
    `;

/**
 * __useAllIssueRequestTypesQuery__
 *
 * To run a query within a React component, call `useAllIssueRequestTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useAllIssueRequestTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAllIssueRequestTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAllIssueRequestTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.AllIssueRequestTypesQuery, Types.AllIssueRequestTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AllIssueRequestTypesQuery, Types.AllIssueRequestTypesQueryVariables>(AllIssueRequestTypesDocument, options);
      }
export function useAllIssueRequestTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AllIssueRequestTypesQuery, Types.AllIssueRequestTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AllIssueRequestTypesQuery, Types.AllIssueRequestTypesQueryVariables>(AllIssueRequestTypesDocument, options);
        }
export type AllIssueRequestTypesQueryHookResult = ReturnType<typeof useAllIssueRequestTypesQuery>;
export type AllIssueRequestTypesLazyQueryHookResult = ReturnType<typeof useAllIssueRequestTypesLazyQuery>;
export type AllIssueRequestTypesQueryResult = Apollo.QueryResult<Types.AllIssueRequestTypesQuery, Types.AllIssueRequestTypesQueryVariables>;
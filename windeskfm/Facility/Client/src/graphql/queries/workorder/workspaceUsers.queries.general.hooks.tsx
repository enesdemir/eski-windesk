import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WorkSpacesUsersQueryDocument = gql`
    query WorkSpacesUsersQuery($where: WorkSpaceWhere, $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    name
    owner
    id
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      totalCount
      edges {
        node {
          id
          name
          referenceId
          userOriginal
        }
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesUsersQueryQuery__
 *
 * To run a query within a React component, call `useWorkSpacesUsersQueryQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesUsersQueryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesUsersQueryQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpacesUsersQueryQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesUsersQueryQuery, Types.WorkSpacesUsersQueryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesUsersQueryQuery, Types.WorkSpacesUsersQueryQueryVariables>(WorkSpacesUsersQueryDocument, options);
      }
export function useWorkSpacesUsersQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesUsersQueryQuery, Types.WorkSpacesUsersQueryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesUsersQueryQuery, Types.WorkSpacesUsersQueryQueryVariables>(WorkSpacesUsersQueryDocument, options);
        }
export type WorkSpacesUsersQueryQueryHookResult = ReturnType<typeof useWorkSpacesUsersQueryQuery>;
export type WorkSpacesUsersQueryLazyQueryHookResult = ReturnType<typeof useWorkSpacesUsersQueryLazyQuery>;
export type WorkSpacesUsersQueryQueryResult = Apollo.QueryResult<Types.WorkSpacesUsersQueryQuery, Types.WorkSpacesUsersQueryQueryVariables>;
export const WorkSpacesUsersWithFilterDocument = gql`
    query WorkSpacesUsersWithFilter($where: WorkSpaceWhere, $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      totalCount
      edges {
        node {
          name
          referenceId
          userOriginal
        }
      }
      edges {
        isDeleted
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesUsersWithFilterQuery__
 *
 * To run a query within a React component, call `useWorkSpacesUsersWithFilterQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesUsersWithFilterQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesUsersWithFilterQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpacesUsersWithFilterQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesUsersWithFilterQuery, Types.WorkSpacesUsersWithFilterQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesUsersWithFilterQuery, Types.WorkSpacesUsersWithFilterQueryVariables>(WorkSpacesUsersWithFilterDocument, options);
      }
export function useWorkSpacesUsersWithFilterLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesUsersWithFilterQuery, Types.WorkSpacesUsersWithFilterQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesUsersWithFilterQuery, Types.WorkSpacesUsersWithFilterQueryVariables>(WorkSpacesUsersWithFilterDocument, options);
        }
export type WorkSpacesUsersWithFilterQueryHookResult = ReturnType<typeof useWorkSpacesUsersWithFilterQuery>;
export type WorkSpacesUsersWithFilterLazyQueryHookResult = ReturnType<typeof useWorkSpacesUsersWithFilterLazyQuery>;
export type WorkSpacesUsersWithFilterQueryResult = Apollo.QueryResult<Types.WorkSpacesUsersWithFilterQuery, Types.WorkSpacesUsersWithFilterQueryVariables>;
export const WorkSpacesUsersWithPaginationAndFilterDocument = gql`
    query WorkSpacesUsersWithPaginationAndFilter($where: WorkSpaceWhere, $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere, $first: Int, $after: String) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    hasMemberUsersConnection(
      where: $hasMemberUsersConnectionWhere2
      first: $first
      after: $after
    ) {
      totalCount
      edges {
        node {
          name
          referenceId
          userOriginal
        }
        cursor
        isDeleted
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesUsersWithPaginationAndFilterQuery__
 *
 * To run a query within a React component, call `useWorkSpacesUsersWithPaginationAndFilterQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesUsersWithPaginationAndFilterQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesUsersWithPaginationAndFilterQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *      first: // value for 'first'
 *      after: // value for 'after'
 *   },
 * });
 */
export function useWorkSpacesUsersWithPaginationAndFilterQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesUsersWithPaginationAndFilterQuery, Types.WorkSpacesUsersWithPaginationAndFilterQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesUsersWithPaginationAndFilterQuery, Types.WorkSpacesUsersWithPaginationAndFilterQueryVariables>(WorkSpacesUsersWithPaginationAndFilterDocument, options);
      }
export function useWorkSpacesUsersWithPaginationAndFilterLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesUsersWithPaginationAndFilterQuery, Types.WorkSpacesUsersWithPaginationAndFilterQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesUsersWithPaginationAndFilterQuery, Types.WorkSpacesUsersWithPaginationAndFilterQueryVariables>(WorkSpacesUsersWithPaginationAndFilterDocument, options);
        }
export type WorkSpacesUsersWithPaginationAndFilterQueryHookResult = ReturnType<typeof useWorkSpacesUsersWithPaginationAndFilterQuery>;
export type WorkSpacesUsersWithPaginationAndFilterLazyQueryHookResult = ReturnType<typeof useWorkSpacesUsersWithPaginationAndFilterLazyQuery>;
export type WorkSpacesUsersWithPaginationAndFilterQueryResult = Apollo.QueryResult<Types.WorkSpacesUsersWithPaginationAndFilterQuery, Types.WorkSpacesUsersWithPaginationAndFilterQueryVariables>;
export const WorkSpacesUsersReferenceIDsDocument = gql`
    query WorkSpacesUsersReferenceIDs($where: WorkSpaceWhere, $hasMemberUsersConnectionWhere2: WorkSpaceHasMemberUsersConnectionWhere) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    hasMemberUsersConnection(where: $hasMemberUsersConnectionWhere2) {
      totalCount
      edges {
        node {
          name
          referenceId
        }
      }
      edges {
        isDeleted
      }
    }
  }
}
    `;

/**
 * __useWorkSpacesUsersReferenceIDsQuery__
 *
 * To run a query within a React component, call `useWorkSpacesUsersReferenceIDsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpacesUsersReferenceIDsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpacesUsersReferenceIDsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasMemberUsersConnectionWhere2: // value for 'hasMemberUsersConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpacesUsersReferenceIDsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpacesUsersReferenceIDsQuery, Types.WorkSpacesUsersReferenceIDsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpacesUsersReferenceIDsQuery, Types.WorkSpacesUsersReferenceIDsQueryVariables>(WorkSpacesUsersReferenceIDsDocument, options);
      }
export function useWorkSpacesUsersReferenceIDsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpacesUsersReferenceIDsQuery, Types.WorkSpacesUsersReferenceIDsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpacesUsersReferenceIDsQuery, Types.WorkSpacesUsersReferenceIDsQueryVariables>(WorkSpacesUsersReferenceIDsDocument, options);
        }
export type WorkSpacesUsersReferenceIDsQueryHookResult = ReturnType<typeof useWorkSpacesUsersReferenceIDsQuery>;
export type WorkSpacesUsersReferenceIDsLazyQueryHookResult = ReturnType<typeof useWorkSpacesUsersReferenceIDsLazyQuery>;
export type WorkSpacesUsersReferenceIDsQueryResult = Apollo.QueryResult<Types.WorkSpacesUsersReferenceIDsQuery, Types.WorkSpacesUsersReferenceIDsQueryVariables>;
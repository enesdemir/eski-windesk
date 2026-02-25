import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const RequestTypeByDocument = gql`
    query RequestTypeBy($workSpacesWhere2: WorkSpaceWhere, $requestTypeByConnectionWhere2: WorkSpaceEnvironmentRequestTypeByConnectionWhere, $sort: [WorkSpaceEnvironmentRequestTypeByConnectionSort!], $first: Int, $after: String) @api(name: generalWorkspace) {
  workSpaces(where: $workSpacesWhere2) {
    id
    name
    workSpaceEnvironments {
      requestTypeByConnection(
        where: $requestTypeByConnectionWhere2
        sort: $sort
        first: $first
        after: $after
      ) {
        edges {
          id
          isDeleted
          node {
            code
            name
            id
            language
          }
        }
        totalCount
        pageInfo {
          endCursor
          hasNextPage
          hasPreviousPage
          startCursor
        }
      }
    }
    __typename
  }
}
    `;

/**
 * __useRequestTypeByQuery__
 *
 * To run a query within a React component, call `useRequestTypeByQuery` and pass it any options that fit your needs.
 * When your component renders, `useRequestTypeByQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useRequestTypeByQuery({
 *   variables: {
 *      workSpacesWhere2: // value for 'workSpacesWhere2'
 *      requestTypeByConnectionWhere2: // value for 'requestTypeByConnectionWhere2'
 *      sort: // value for 'sort'
 *      first: // value for 'first'
 *      after: // value for 'after'
 *   },
 * });
 */
export function useRequestTypeByQuery(baseOptions?: Apollo.QueryHookOptions<Types.RequestTypeByQuery, Types.RequestTypeByQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.RequestTypeByQuery, Types.RequestTypeByQueryVariables>(RequestTypeByDocument, options);
      }
export function useRequestTypeByLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.RequestTypeByQuery, Types.RequestTypeByQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.RequestTypeByQuery, Types.RequestTypeByQueryVariables>(RequestTypeByDocument, options);
        }
export type RequestTypeByQueryHookResult = ReturnType<typeof useRequestTypeByQuery>;
export type RequestTypeByLazyQueryHookResult = ReturnType<typeof useRequestTypeByLazyQuery>;
export type RequestTypeByQueryResult = Apollo.QueryResult<Types.RequestTypeByQuery, Types.RequestTypeByQueryVariables>;
export const RequestTypeByWorkSpaceDocument = gql`
    query RequestTypeByWorkSpace($where: WorkSpaceWhere, $workSpaceEnvironmentsConnectionWhere2: WorkSpaceWorkSpaceEnvironmentsConnectionWhere, $requestTypeByConnectionWhere2: WorkSpaceEnvironmentRequestTypeByConnectionWhere, $sort: [WorkSpaceEnvironmentRequestTypeByConnectionSort!]) @api(name: generalWorkspace) {
  workSpaces(where: $where) {
    id
    name
    workSpaceEnvironmentsConnection(where: $workSpaceEnvironmentsConnectionWhere2) {
      edges {
        node {
          requestTypeByConnection(where: $requestTypeByConnectionWhere2, sort: $sort) {
            edges {
              node {
                code
                language
                name
                id
              }
            }
            totalCount
          }
        }
      }
    }
  }
}
    `;

/**
 * __useRequestTypeByWorkSpaceQuery__
 *
 * To run a query within a React component, call `useRequestTypeByWorkSpaceQuery` and pass it any options that fit your needs.
 * When your component renders, `useRequestTypeByWorkSpaceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useRequestTypeByWorkSpaceQuery({
 *   variables: {
 *      where: // value for 'where'
 *      workSpaceEnvironmentsConnectionWhere2: // value for 'workSpaceEnvironmentsConnectionWhere2'
 *      requestTypeByConnectionWhere2: // value for 'requestTypeByConnectionWhere2'
 *      sort: // value for 'sort'
 *   },
 * });
 */
export function useRequestTypeByWorkSpaceQuery(baseOptions?: Apollo.QueryHookOptions<Types.RequestTypeByWorkSpaceQuery, Types.RequestTypeByWorkSpaceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.RequestTypeByWorkSpaceQuery, Types.RequestTypeByWorkSpaceQueryVariables>(RequestTypeByWorkSpaceDocument, options);
      }
export function useRequestTypeByWorkSpaceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.RequestTypeByWorkSpaceQuery, Types.RequestTypeByWorkSpaceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.RequestTypeByWorkSpaceQuery, Types.RequestTypeByWorkSpaceQueryVariables>(RequestTypeByWorkSpaceDocument, options);
        }
export type RequestTypeByWorkSpaceQueryHookResult = ReturnType<typeof useRequestTypeByWorkSpaceQuery>;
export type RequestTypeByWorkSpaceLazyQueryHookResult = ReturnType<typeof useRequestTypeByWorkSpaceLazyQuery>;
export type RequestTypeByWorkSpaceQueryResult = Apollo.QueryResult<Types.RequestTypeByWorkSpaceQuery, Types.RequestTypeByWorkSpaceQueryVariables>;
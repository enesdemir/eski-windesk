import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetUserAssigneeTaskStatesDocument = gql`
    query GetUserAssigneeTaskStates($userId: String) @api(name: workspace) {
  getUserAssigneeTaskStates(userId: $userId) {
    name1
    id1
    name2
    id2
  }
}
    `;

/**
 * __useGetUserAssigneeTaskStatesQuery__
 *
 * To run a query within a React component, call `useGetUserAssigneeTaskStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserAssigneeTaskStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserAssigneeTaskStatesQuery({
 *   variables: {
 *      userId: // value for 'userId'
 *   },
 * });
 */
export function useGetUserAssigneeTaskStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUserAssigneeTaskStatesQuery, Types.GetUserAssigneeTaskStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUserAssigneeTaskStatesQuery, Types.GetUserAssigneeTaskStatesQueryVariables>(GetUserAssigneeTaskStatesDocument, options);
      }
export function useGetUserAssigneeTaskStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUserAssigneeTaskStatesQuery, Types.GetUserAssigneeTaskStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUserAssigneeTaskStatesQuery, Types.GetUserAssigneeTaskStatesQueryVariables>(GetUserAssigneeTaskStatesDocument, options);
        }
export type GetUserAssigneeTaskStatesQueryHookResult = ReturnType<typeof useGetUserAssigneeTaskStatesQuery>;
export type GetUserAssigneeTaskStatesLazyQueryHookResult = ReturnType<typeof useGetUserAssigneeTaskStatesLazyQuery>;
export type GetUserAssigneeTaskStatesQueryResult = Apollo.QueryResult<Types.GetUserAssigneeTaskStatesQuery, Types.GetUserAssigneeTaskStatesQueryVariables>;
export const GetUserGroupTaskStatesDocument = gql`
    query GetUserGroupTaskStates @api(name: workspace) {
  getUserGroupTaskStates {
    name1
    id1
    name2
    id2
  }
}
    `;

/**
 * __useGetUserGroupTaskStatesQuery__
 *
 * To run a query within a React component, call `useGetUserGroupTaskStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetUserGroupTaskStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetUserGroupTaskStatesQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetUserGroupTaskStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetUserGroupTaskStatesQuery, Types.GetUserGroupTaskStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetUserGroupTaskStatesQuery, Types.GetUserGroupTaskStatesQueryVariables>(GetUserGroupTaskStatesDocument, options);
      }
export function useGetUserGroupTaskStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetUserGroupTaskStatesQuery, Types.GetUserGroupTaskStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetUserGroupTaskStatesQuery, Types.GetUserGroupTaskStatesQueryVariables>(GetUserGroupTaskStatesDocument, options);
        }
export type GetUserGroupTaskStatesQueryHookResult = ReturnType<typeof useGetUserGroupTaskStatesQuery>;
export type GetUserGroupTaskStatesLazyQueryHookResult = ReturnType<typeof useGetUserGroupTaskStatesLazyQuery>;
export type GetUserGroupTaskStatesQueryResult = Apollo.QueryResult<Types.GetUserGroupTaskStatesQuery, Types.GetUserGroupTaskStatesQueryVariables>;
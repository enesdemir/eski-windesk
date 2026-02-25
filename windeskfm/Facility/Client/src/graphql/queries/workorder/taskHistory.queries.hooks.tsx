import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetTasksAndStateHistoriesDocument = gql`
    query GetTasksAndStateHistories($taskId: String!) @api(name: workspace) {
  getTasksAndStateHistories(taskId: $taskId) {
    createdAt
  }
}
    `;

/**
 * __useGetTasksAndStateHistoriesQuery__
 *
 * To run a query within a React component, call `useGetTasksAndStateHistoriesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetTasksAndStateHistoriesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetTasksAndStateHistoriesQuery({
 *   variables: {
 *      taskId: // value for 'taskId'
 *   },
 * });
 */
export function useGetTasksAndStateHistoriesQuery(baseOptions: Apollo.QueryHookOptions<Types.GetTasksAndStateHistoriesQuery, Types.GetTasksAndStateHistoriesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetTasksAndStateHistoriesQuery, Types.GetTasksAndStateHistoriesQueryVariables>(GetTasksAndStateHistoriesDocument, options);
      }
export function useGetTasksAndStateHistoriesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetTasksAndStateHistoriesQuery, Types.GetTasksAndStateHistoriesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetTasksAndStateHistoriesQuery, Types.GetTasksAndStateHistoriesQueryVariables>(GetTasksAndStateHistoriesDocument, options);
        }
export type GetTasksAndStateHistoriesQueryHookResult = ReturnType<typeof useGetTasksAndStateHistoriesQuery>;
export type GetTasksAndStateHistoriesLazyQueryHookResult = ReturnType<typeof useGetTasksAndStateHistoriesLazyQuery>;
export type GetTasksAndStateHistoriesQueryResult = Apollo.QueryResult<Types.GetTasksAndStateHistoriesQuery, Types.GetTasksAndStateHistoriesQueryVariables>;
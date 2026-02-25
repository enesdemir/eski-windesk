import * as Types from '../../types/notification.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetSmsLogsDocument = gql`
    query GetSmsLogs($filter: SmsLogsFilterInput, $pagination: PaginationInput) @api(name: notification) {
  getSmsLogs(filter: $filter, pagination: $pagination) {
    items {
      content
      createdAt
      person
      status
      to
      periodUid
    }
    limit
    offset
  }
}
    `;

/**
 * __useGetSmsLogsQuery__
 *
 * To run a query within a React component, call `useGetSmsLogsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetSmsLogsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetSmsLogsQuery({
 *   variables: {
 *      filter: // value for 'filter'
 *      pagination: // value for 'pagination'
 *   },
 * });
 */
export function useGetSmsLogsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetSmsLogsQuery, Types.GetSmsLogsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetSmsLogsQuery, Types.GetSmsLogsQueryVariables>(GetSmsLogsDocument, options);
      }
export function useGetSmsLogsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetSmsLogsQuery, Types.GetSmsLogsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetSmsLogsQuery, Types.GetSmsLogsQueryVariables>(GetSmsLogsDocument, options);
        }
export type GetSmsLogsQueryHookResult = ReturnType<typeof useGetSmsLogsQuery>;
export type GetSmsLogsLazyQueryHookResult = ReturnType<typeof useGetSmsLogsLazyQuery>;
export type GetSmsLogsQueryResult = Apollo.QueryResult<Types.GetSmsLogsQuery, Types.GetSmsLogsQueryVariables>;
import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const TaskGeneralsDocument = gql`
    query TaskGenerals($where: TaskGeneralWorkSpaceCurrrentStateConnectionWhere, $taskGeneralsWhere2: TaskGeneralWhere) @api(name: generalWorkspace) {
  taskGenerals(where: $taskGeneralsWhere2) {
    workSpaceCurrrentStateConnection(where: $where) {
      edges {
        time
        deliveredTime
      }
    }
  }
}
    `;

/**
 * __useTaskGeneralsQuery__
 *
 * To run a query within a React component, call `useTaskGeneralsQuery` and pass it any options that fit your needs.
 * When your component renders, `useTaskGeneralsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useTaskGeneralsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      taskGeneralsWhere2: // value for 'taskGeneralsWhere2'
 *   },
 * });
 */
export function useTaskGeneralsQuery(baseOptions?: Apollo.QueryHookOptions<Types.TaskGeneralsQuery, Types.TaskGeneralsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.TaskGeneralsQuery, Types.TaskGeneralsQueryVariables>(TaskGeneralsDocument, options);
      }
export function useTaskGeneralsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.TaskGeneralsQuery, Types.TaskGeneralsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.TaskGeneralsQuery, Types.TaskGeneralsQueryVariables>(TaskGeneralsDocument, options);
        }
export type TaskGeneralsQueryHookResult = ReturnType<typeof useTaskGeneralsQuery>;
export type TaskGeneralsLazyQueryHookResult = ReturnType<typeof useTaskGeneralsLazyQuery>;
export type TaskGeneralsQueryResult = Apollo.QueryResult<Types.TaskGeneralsQuery, Types.TaskGeneralsQueryVariables>;
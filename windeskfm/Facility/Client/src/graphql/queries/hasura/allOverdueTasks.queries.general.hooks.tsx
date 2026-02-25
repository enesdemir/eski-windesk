import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_All_Overdue_TasksDocument = gql`
    query Analytical_All_Overdue_Tasks($where: analytical_ASTask_Tree_Table_bool_exp, $limit: Int, $offset: Int, $orderBy: [analytical_ASTask_Tree_Table_order_by!], $analyticalAsTaskTreeTableAggregateWhere2: analytical_ASTask_Tree_Table_bool_exp) @api(name: generalHasura) {
  analytical_ASTask_Tree_Table(
    where: $where
    limit: $limit
    offset: $offset
    order_by: $orderBy
  ) {
    Priority
    Priority_Code
    Request_Type
    Request_Type_Code
    Requested_By
    SLA_Status
    Space_Id
    Space_Name
    State_Name
    State_Type
    Target_End_Date
    Task_Code
    Task_CreatedDate
    Task_Id
    Type
    Task_TimeZone
    WorkSpace_Name
    WorkSpace_Id
  }
  analytical_ASTask_Tree_Table_aggregate(
    where: $analyticalAsTaskTreeTableAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_All_Overdue_TasksQuery__
 *
 * To run a query within a React component, call `useAnalytical_All_Overdue_TasksQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_All_Overdue_TasksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_All_Overdue_TasksQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      analyticalAsTaskTreeTableAggregateWhere2: // value for 'analyticalAsTaskTreeTableAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_All_Overdue_TasksQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_All_Overdue_TasksQuery, Types.Analytical_All_Overdue_TasksQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_All_Overdue_TasksQuery, Types.Analytical_All_Overdue_TasksQueryVariables>(Analytical_All_Overdue_TasksDocument, options);
      }
export function useAnalytical_All_Overdue_TasksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_All_Overdue_TasksQuery, Types.Analytical_All_Overdue_TasksQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_All_Overdue_TasksQuery, Types.Analytical_All_Overdue_TasksQueryVariables>(Analytical_All_Overdue_TasksDocument, options);
        }
export type Analytical_All_Overdue_TasksQueryHookResult = ReturnType<typeof useAnalytical_All_Overdue_TasksQuery>;
export type Analytical_All_Overdue_TasksLazyQueryHookResult = ReturnType<typeof useAnalytical_All_Overdue_TasksLazyQuery>;
export type Analytical_All_Overdue_TasksQueryResult = Apollo.QueryResult<Types.Analytical_All_Overdue_TasksQuery, Types.Analytical_All_Overdue_TasksQueryVariables>;
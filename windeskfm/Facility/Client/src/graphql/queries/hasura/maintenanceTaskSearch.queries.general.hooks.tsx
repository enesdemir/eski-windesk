import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_MaintenanceDocument = gql`
    query analytical_Search_Maintenance($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_Maintenance_order_by!], $where: analytical_Search_Maintenance_bool_exp, $analytical_Search_MaintenanceAggregateWhere2: analytical_Search_Maintenance_bool_exp) @api(name: generalHasura) {
  analytical_Search_Maintenance(
    where: $where
    limit: $limit
    offset: $offset
    order_by: $orderBy
  ) {
    Assigned_Group
    Assigned_Group_Id
    Assigned_User
    Assigned_User_Reference
    CreatedAt
    No
    Priority
    Priority_Code
    RequestedBy
    RequestedBy_Reference
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    WorkSpace
    WorkSpace_Id
    Task_Id
    Target_End_Date
    Plan_Name
    Completed_Date
  }
  analytical_Search_Maintenance_aggregate(
    where: $analytical_Search_MaintenanceAggregateWhere2
  ) {
    aggregate {
      count
      __typename
    }
    __typename
  }
}
    `;

/**
 * __useAnalytical_Search_MaintenanceQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_MaintenanceQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_MaintenanceQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_MaintenanceQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analytical_Search_MaintenanceAggregateWhere2: // value for 'analytical_Search_MaintenanceAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_MaintenanceQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_MaintenanceQuery, Types.Analytical_Search_MaintenanceQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_MaintenanceQuery, Types.Analytical_Search_MaintenanceQueryVariables>(Analytical_Search_MaintenanceDocument, options);
      }
export function useAnalytical_Search_MaintenanceLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_MaintenanceQuery, Types.Analytical_Search_MaintenanceQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_MaintenanceQuery, Types.Analytical_Search_MaintenanceQueryVariables>(Analytical_Search_MaintenanceDocument, options);
        }
export type Analytical_Search_MaintenanceQueryHookResult = ReturnType<typeof useAnalytical_Search_MaintenanceQuery>;
export type Analytical_Search_MaintenanceLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_MaintenanceLazyQuery>;
export type Analytical_Search_MaintenanceQueryResult = Apollo.QueryResult<Types.Analytical_Search_MaintenanceQuery, Types.Analytical_Search_MaintenanceQueryVariables>;
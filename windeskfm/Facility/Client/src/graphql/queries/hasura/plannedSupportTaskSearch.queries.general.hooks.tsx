import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_SupportDocument = gql`
    query analytical_Search_Support($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_Support_order_by!], $where: analytical_Search_Support_bool_exp, $analytical_Search_SupportAggregateWhere2: analytical_Search_Support_bool_exp) @api(name: generalHasura) {
  analytical_Search_Support(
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
  analytical_Search_Support_aggregate(
    where: $analytical_Search_SupportAggregateWhere2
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
 * __useAnalytical_Search_SupportQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_SupportQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_SupportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_SupportQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analytical_Search_SupportAggregateWhere2: // value for 'analytical_Search_SupportAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_SupportQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_SupportQuery, Types.Analytical_Search_SupportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_SupportQuery, Types.Analytical_Search_SupportQueryVariables>(Analytical_Search_SupportDocument, options);
      }
export function useAnalytical_Search_SupportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_SupportQuery, Types.Analytical_Search_SupportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_SupportQuery, Types.Analytical_Search_SupportQueryVariables>(Analytical_Search_SupportDocument, options);
        }
export type Analytical_Search_SupportQueryHookResult = ReturnType<typeof useAnalytical_Search_SupportQuery>;
export type Analytical_Search_SupportLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_SupportLazyQuery>;
export type Analytical_Search_SupportQueryResult = Apollo.QueryResult<Types.Analytical_Search_SupportQuery, Types.Analytical_Search_SupportQueryVariables>;
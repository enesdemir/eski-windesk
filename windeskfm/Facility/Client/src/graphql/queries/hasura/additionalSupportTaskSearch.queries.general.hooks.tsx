import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_AdditionalSupportDocument = gql`
    query analytical_Search_AdditionalSupport($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_AdditionalSupport_order_by!], $where: analytical_Search_AdditionalSupport_bool_exp, $analytical_Search_AdditionalSupportAggregateWhere2: analytical_Search_AdditionalSupport_bool_exp) @api(name: generalHasura) {
  analytical_Search_AdditionalSupport(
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
    Location
    Location_Id
    Request_Type
    Request_Type_Code
    SLA_Due_Date
    SR_No
    Task_Id
    Category
    Category_Code
    Completed_Date
  }
  analytical_Search_AdditionalSupport_aggregate(
    where: $analytical_Search_AdditionalSupportAggregateWhere2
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
 * __useAnalytical_Search_AdditionalSupportQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_AdditionalSupportQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_AdditionalSupportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_AdditionalSupportQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analytical_Search_AdditionalSupportAggregateWhere2: // value for 'analytical_Search_AdditionalSupportAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_AdditionalSupportQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_AdditionalSupportQuery, Types.Analytical_Search_AdditionalSupportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_AdditionalSupportQuery, Types.Analytical_Search_AdditionalSupportQueryVariables>(Analytical_Search_AdditionalSupportDocument, options);
      }
export function useAnalytical_Search_AdditionalSupportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_AdditionalSupportQuery, Types.Analytical_Search_AdditionalSupportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_AdditionalSupportQuery, Types.Analytical_Search_AdditionalSupportQueryVariables>(Analytical_Search_AdditionalSupportDocument, options);
        }
export type Analytical_Search_AdditionalSupportQueryHookResult = ReturnType<typeof useAnalytical_Search_AdditionalSupportQuery>;
export type Analytical_Search_AdditionalSupportLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_AdditionalSupportLazyQuery>;
export type Analytical_Search_AdditionalSupportQueryResult = Apollo.QueryResult<Types.Analytical_Search_AdditionalSupportQuery, Types.Analytical_Search_AdditionalSupportQueryVariables>;
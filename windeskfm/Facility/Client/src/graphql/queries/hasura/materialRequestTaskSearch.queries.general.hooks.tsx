import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_MaterialRequestDocument = gql`
    query analytical_Search_MaterialRequest($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_MaterialRequest_order_by!], $where: analytical_Search_MaterialRequest_bool_exp, $analytical_Search_MaterialRequestAggregateWhere2: analytical_Search_MaterialRequest_bool_exp) @api(name: generalHasura) {
  analytical_Search_MaterialRequest(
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
    RequestedBy
    SLA_Due_Date
    SR_No
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    WorkSpace
    WorkSpace_Id
    Task_Id
    __typename
  }
  analytical_Search_MaterialRequest_aggregate(
    where: $analytical_Search_MaterialRequestAggregateWhere2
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
 * __useAnalytical_Search_MaterialRequestQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_MaterialRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_MaterialRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_MaterialRequestQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analytical_Search_MaterialRequestAggregateWhere2: // value for 'analytical_Search_MaterialRequestAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_MaterialRequestQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_MaterialRequestQuery, Types.Analytical_Search_MaterialRequestQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_MaterialRequestQuery, Types.Analytical_Search_MaterialRequestQueryVariables>(Analytical_Search_MaterialRequestDocument, options);
      }
export function useAnalytical_Search_MaterialRequestLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_MaterialRequestQuery, Types.Analytical_Search_MaterialRequestQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_MaterialRequestQuery, Types.Analytical_Search_MaterialRequestQueryVariables>(Analytical_Search_MaterialRequestDocument, options);
        }
export type Analytical_Search_MaterialRequestQueryHookResult = ReturnType<typeof useAnalytical_Search_MaterialRequestQuery>;
export type Analytical_Search_MaterialRequestLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_MaterialRequestLazyQuery>;
export type Analytical_Search_MaterialRequestQueryResult = Apollo.QueryResult<Types.Analytical_Search_MaterialRequestQuery, Types.Analytical_Search_MaterialRequestQueryVariables>;
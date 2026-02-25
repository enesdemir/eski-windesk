import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_TechnicalHelpDeskDocument = gql`
    query Analytical_Search_TechnicalHelpDesk($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_TechnicalHelpDesk_order_by!], $where: analytical_Search_TechnicalHelpDesk_bool_exp, $analyticalSearchTechnicalHelpDeskAggregateWhere2: analytical_Search_TechnicalHelpDesk_bool_exp) @api(name: generalHasura) {
  analytical_Search_TechnicalHelpDesk(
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
    Location
    Location_Id
    No
    Priority
    Priority_Code
    RequestedBy
    RequestedBy_Reference
    SLA_Due_Date
    SR_No
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    Task_Id
    Topic
    Topic_Code
    Type
    Type_Code
    WorkSpace
    WorkSpace_Id
  }
  analytical_Search_TechnicalHelpDesk_aggregate(
    where: $analyticalSearchTechnicalHelpDeskAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Search_TechnicalHelpDeskQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_TechnicalHelpDeskQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_TechnicalHelpDeskQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_TechnicalHelpDeskQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analyticalSearchTechnicalHelpDeskAggregateWhere2: // value for 'analyticalSearchTechnicalHelpDeskAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_TechnicalHelpDeskQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_TechnicalHelpDeskQuery, Types.Analytical_Search_TechnicalHelpDeskQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_TechnicalHelpDeskQuery, Types.Analytical_Search_TechnicalHelpDeskQueryVariables>(Analytical_Search_TechnicalHelpDeskDocument, options);
      }
export function useAnalytical_Search_TechnicalHelpDeskLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_TechnicalHelpDeskQuery, Types.Analytical_Search_TechnicalHelpDeskQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_TechnicalHelpDeskQuery, Types.Analytical_Search_TechnicalHelpDeskQueryVariables>(Analytical_Search_TechnicalHelpDeskDocument, options);
        }
export type Analytical_Search_TechnicalHelpDeskQueryHookResult = ReturnType<typeof useAnalytical_Search_TechnicalHelpDeskQuery>;
export type Analytical_Search_TechnicalHelpDeskLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_TechnicalHelpDeskLazyQuery>;
export type Analytical_Search_TechnicalHelpDeskQueryResult = Apollo.QueryResult<Types.Analytical_Search_TechnicalHelpDeskQuery, Types.Analytical_Search_TechnicalHelpDeskQueryVariables>;
export const Analytical_Search_SupportHelpDeskDocument = gql`
    query Analytical_Search_SupportHelpDesk($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_SupportHelpDesk_order_by!], $where: analytical_Search_SupportHelpDesk_bool_exp, $analyticalSearchSupportHelpDeskAggregateWhere2: analytical_Search_SupportHelpDesk_bool_exp) @api(name: generalHasura) {
  analytical_Search_SupportHelpDesk(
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
    Location
    Location_Id
    No
    Priority
    Priority_Code
    RequestedBy
    RequestedBy_Reference
    SLA_Due_Date
    SR_No
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    Task_Id
    Topic
    Topic_Code
    Type
    Type_Code
    WorkSpace
    WorkSpace_Id
  }
  analytical_Search_SupportHelpDesk_aggregate(
    where: $analyticalSearchSupportHelpDeskAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Search_SupportHelpDeskQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_SupportHelpDeskQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_SupportHelpDeskQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_SupportHelpDeskQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analyticalSearchSupportHelpDeskAggregateWhere2: // value for 'analyticalSearchSupportHelpDeskAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_SupportHelpDeskQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_SupportHelpDeskQuery, Types.Analytical_Search_SupportHelpDeskQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_SupportHelpDeskQuery, Types.Analytical_Search_SupportHelpDeskQueryVariables>(Analytical_Search_SupportHelpDeskDocument, options);
      }
export function useAnalytical_Search_SupportHelpDeskLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_SupportHelpDeskQuery, Types.Analytical_Search_SupportHelpDeskQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_SupportHelpDeskQuery, Types.Analytical_Search_SupportHelpDeskQueryVariables>(Analytical_Search_SupportHelpDeskDocument, options);
        }
export type Analytical_Search_SupportHelpDeskQueryHookResult = ReturnType<typeof useAnalytical_Search_SupportHelpDeskQuery>;
export type Analytical_Search_SupportHelpDeskLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_SupportHelpDeskLazyQuery>;
export type Analytical_Search_SupportHelpDeskQueryResult = Apollo.QueryResult<Types.Analytical_Search_SupportHelpDeskQuery, Types.Analytical_Search_SupportHelpDeskQueryVariables>;
export const Analytical_Search_OperationCenterDocument = gql`
    query Analytical_Search_OperationCenter($limit: Int!, $offset: Int!, $orderBy: [analytical_Search_OperationCenter_order_by!], $where: analytical_Search_OperationCenter_bool_exp, $analytical_Search_OperationCenterAggregateWhere2: analytical_Search_OperationCenter_bool_exp) @api(name: generalHasura) {
  analytical_Search_OperationCenter(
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
    Location
    Location_Id
    No
    Priority
    Priority_Code
    RequestedBy
    RequestedBy_Reference
    SLA_Due_Date
    SR_No
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    Task_Id
    Topic
    Topic_Code
    Type
    Type_Code
    WorkSpace
    WorkSpace_Id
    __typename
  }
  analytical_Search_OperationCenter_aggregate(
    where: $analytical_Search_OperationCenterAggregateWhere2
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
 * __useAnalytical_Search_OperationCenterQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_OperationCenterQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_OperationCenterQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_OperationCenterQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      where: // value for 'where'
 *      analytical_Search_OperationCenterAggregateWhere2: // value for 'analytical_Search_OperationCenterAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Search_OperationCenterQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_Search_OperationCenterQuery, Types.Analytical_Search_OperationCenterQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_OperationCenterQuery, Types.Analytical_Search_OperationCenterQueryVariables>(Analytical_Search_OperationCenterDocument, options);
      }
export function useAnalytical_Search_OperationCenterLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_OperationCenterQuery, Types.Analytical_Search_OperationCenterQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_OperationCenterQuery, Types.Analytical_Search_OperationCenterQueryVariables>(Analytical_Search_OperationCenterDocument, options);
        }
export type Analytical_Search_OperationCenterQueryHookResult = ReturnType<typeof useAnalytical_Search_OperationCenterQuery>;
export type Analytical_Search_OperationCenterLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_OperationCenterLazyQuery>;
export type Analytical_Search_OperationCenterQueryResult = Apollo.QueryResult<Types.Analytical_Search_OperationCenterQuery, Types.Analytical_Search_OperationCenterQueryVariables>;
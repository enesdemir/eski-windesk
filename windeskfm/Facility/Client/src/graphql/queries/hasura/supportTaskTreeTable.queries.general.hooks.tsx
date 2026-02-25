import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_AsTask_Tree_TableDocument = gql`
    query Analytical_ASTask_Tree_Table($where: analytical_ASTask_Tree_Table_bool_exp, $limit: Int, $offset: Int, $orderBy: [analytical_ASTask_Tree_Table_order_by!], $analyticalAsTaskTreeTableAggregateWhere2: analytical_ASTask_Tree_Table_bool_exp, $analyticalAsTaskTreeTableAggregateLimit2: Int, $analyticalAsTaskTreeTableAggregateOffset2: Int, $analyticalAsTaskTreeTableAggregateOrderBy2: [analytical_ASTask_Tree_Table_order_by!]) @api(name: generalHasura) {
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
    limit: $analyticalAsTaskTreeTableAggregateLimit2
    offset: $analyticalAsTaskTreeTableAggregateOffset2
    order_by: $analyticalAsTaskTreeTableAggregateOrderBy2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_AsTask_Tree_TableQuery__
 *
 * To run a query within a React component, call `useAnalytical_AsTask_Tree_TableQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_AsTask_Tree_TableQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_AsTask_Tree_TableQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      analyticalAsTaskTreeTableAggregateWhere2: // value for 'analyticalAsTaskTreeTableAggregateWhere2'
 *      analyticalAsTaskTreeTableAggregateLimit2: // value for 'analyticalAsTaskTreeTableAggregateLimit2'
 *      analyticalAsTaskTreeTableAggregateOffset2: // value for 'analyticalAsTaskTreeTableAggregateOffset2'
 *      analyticalAsTaskTreeTableAggregateOrderBy2: // value for 'analyticalAsTaskTreeTableAggregateOrderBy2'
 *   },
 * });
 */
export function useAnalytical_AsTask_Tree_TableQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_AsTask_Tree_TableQuery, Types.Analytical_AsTask_Tree_TableQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_AsTask_Tree_TableQuery, Types.Analytical_AsTask_Tree_TableQueryVariables>(Analytical_AsTask_Tree_TableDocument, options);
      }
export function useAnalytical_AsTask_Tree_TableLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_AsTask_Tree_TableQuery, Types.Analytical_AsTask_Tree_TableQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_AsTask_Tree_TableQuery, Types.Analytical_AsTask_Tree_TableQueryVariables>(Analytical_AsTask_Tree_TableDocument, options);
        }
export type Analytical_AsTask_Tree_TableQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Tree_TableQuery>;
export type Analytical_AsTask_Tree_TableLazyQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Tree_TableLazyQuery>;
export type Analytical_AsTask_Tree_TableQueryResult = Apollo.QueryResult<Types.Analytical_AsTask_Tree_TableQuery, Types.Analytical_AsTask_Tree_TableQueryVariables>;
export const Analytical_FTask_Tree_TableDocument = gql`
    query Analytical_FTask_Tree_Table($where: analytical_FTask_Tree_Table_bool_exp, $orderBy: [analytical_FTask_Tree_Table_order_by!], $offset: Int, $limit: Int, $analyticalFTaskTreeTableAggregateWhere2: analytical_FTask_Tree_Table_bool_exp) @api(name: generalHasura) {
  analytical_FTask_Tree_Table(
    where: $where
    order_by: $orderBy
    offset: $offset
    limit: $limit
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
  analytical_FTask_Tree_Table_aggregate(
    where: $analyticalFTaskTreeTableAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_FTask_Tree_TableQuery__
 *
 * To run a query within a React component, call `useAnalytical_FTask_Tree_TableQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_FTask_Tree_TableQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_FTask_Tree_TableQuery({
 *   variables: {
 *      where: // value for 'where'
 *      orderBy: // value for 'orderBy'
 *      offset: // value for 'offset'
 *      limit: // value for 'limit'
 *      analyticalFTaskTreeTableAggregateWhere2: // value for 'analyticalFTaskTreeTableAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_FTask_Tree_TableQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_FTask_Tree_TableQuery, Types.Analytical_FTask_Tree_TableQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_FTask_Tree_TableQuery, Types.Analytical_FTask_Tree_TableQueryVariables>(Analytical_FTask_Tree_TableDocument, options);
      }
export function useAnalytical_FTask_Tree_TableLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_FTask_Tree_TableQuery, Types.Analytical_FTask_Tree_TableQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_FTask_Tree_TableQuery, Types.Analytical_FTask_Tree_TableQueryVariables>(Analytical_FTask_Tree_TableDocument, options);
        }
export type Analytical_FTask_Tree_TableQueryHookResult = ReturnType<typeof useAnalytical_FTask_Tree_TableQuery>;
export type Analytical_FTask_Tree_TableLazyQueryHookResult = ReturnType<typeof useAnalytical_FTask_Tree_TableLazyQuery>;
export type Analytical_FTask_Tree_TableQueryResult = Apollo.QueryResult<Types.Analytical_FTask_Tree_TableQuery, Types.Analytical_FTask_Tree_TableQueryVariables>;
export const Analytical_ITask_Tree_TableDocument = gql`
    query Analytical_ITask_Tree_Table($where: analytical_ITask_Tree_Table_bool_exp, $limit: Int, $offset: Int, $orderBy: [analytical_ITask_Tree_Table_order_by!], $analyticalITaskTreeTableAggregateWhere2: analytical_ITask_Tree_Table_bool_exp) @api(name: generalHasura) {
  analytical_ITask_Tree_Table(
    where: $where
    limit: $limit
    offset: $offset
    order_by: $orderBy
  ) {
    Priority_Code
    Request_Type4
    Request_Type4_Code
    Requested_By
    SLA_Status
    SLA_Status_Type
    Space_Id
    Space_Name
    State_Name
    State_Type
    Target_End_Date
    Task_Code
    Task_CreatedDate
    Task_Id
    Priority
    Task_TimeZone
    Type
    WorkSpace_Id
    WorkSpace_Name
    Request_Type
  }
  analytical_ITask_Tree_Table_aggregate(
    where: $analyticalITaskTreeTableAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_ITask_Tree_TableQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Tree_TableQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Tree_TableQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Tree_TableQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      orderBy: // value for 'orderBy'
 *      analyticalITaskTreeTableAggregateWhere2: // value for 'analyticalITaskTreeTableAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_ITask_Tree_TableQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_ITask_Tree_TableQuery, Types.Analytical_ITask_Tree_TableQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Tree_TableQuery, Types.Analytical_ITask_Tree_TableQueryVariables>(Analytical_ITask_Tree_TableDocument, options);
      }
export function useAnalytical_ITask_Tree_TableLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Tree_TableQuery, Types.Analytical_ITask_Tree_TableQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Tree_TableQuery, Types.Analytical_ITask_Tree_TableQueryVariables>(Analytical_ITask_Tree_TableDocument, options);
        }
export type Analytical_ITask_Tree_TableQueryHookResult = ReturnType<typeof useAnalytical_ITask_Tree_TableQuery>;
export type Analytical_ITask_Tree_TableLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Tree_TableLazyQuery>;
export type Analytical_ITask_Tree_TableQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Tree_TableQuery, Types.Analytical_ITask_Tree_TableQueryVariables>;
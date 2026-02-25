import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_AsTask_Tree_CountDocument = gql`
    query Analytical_ASTask_Tree_Count($where: analytical_ASTask_Tree_Count_bool_exp) @api(name: generalHasura) {
  analytical_ASTask_Tree_Count(where: $where) {
    Facility_Id
    Facility_Name
    Facility_Type
    On_Time_Tasks
    Overdue_Tasks
    Total_Open_Tasks
    WorkSpace_Name
    WorkSpace_Id
  }
}
    `;

/**
 * __useAnalytical_AsTask_Tree_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_AsTask_Tree_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_AsTask_Tree_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_AsTask_Tree_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_AsTask_Tree_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_AsTask_Tree_CountQuery, Types.Analytical_AsTask_Tree_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_AsTask_Tree_CountQuery, Types.Analytical_AsTask_Tree_CountQueryVariables>(Analytical_AsTask_Tree_CountDocument, options);
      }
export function useAnalytical_AsTask_Tree_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_AsTask_Tree_CountQuery, Types.Analytical_AsTask_Tree_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_AsTask_Tree_CountQuery, Types.Analytical_AsTask_Tree_CountQueryVariables>(Analytical_AsTask_Tree_CountDocument, options);
        }
export type Analytical_AsTask_Tree_CountQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Tree_CountQuery>;
export type Analytical_AsTask_Tree_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Tree_CountLazyQuery>;
export type Analytical_AsTask_Tree_CountQueryResult = Apollo.QueryResult<Types.Analytical_AsTask_Tree_CountQuery, Types.Analytical_AsTask_Tree_CountQueryVariables>;
export const Analytical_FTask_Tree_CountDocument = gql`
    query Analytical_FTask_Tree_Count($where: analytical_FTask_Tree_Count_bool_exp) @api(name: generalHasura) {
  analytical_FTask_Tree_Count(where: $where) {
    Facility_Id
    Facility_Name
    Facility_Type
    On_Time_Tasks
    Overdue_Tasks
    Total_Open_Tasks
    WorkSpace_Name
    WorkSpace_Id
  }
}
    `;

/**
 * __useAnalytical_FTask_Tree_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_FTask_Tree_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_FTask_Tree_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_FTask_Tree_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_FTask_Tree_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_FTask_Tree_CountQuery, Types.Analytical_FTask_Tree_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_FTask_Tree_CountQuery, Types.Analytical_FTask_Tree_CountQueryVariables>(Analytical_FTask_Tree_CountDocument, options);
      }
export function useAnalytical_FTask_Tree_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_FTask_Tree_CountQuery, Types.Analytical_FTask_Tree_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_FTask_Tree_CountQuery, Types.Analytical_FTask_Tree_CountQueryVariables>(Analytical_FTask_Tree_CountDocument, options);
        }
export type Analytical_FTask_Tree_CountQueryHookResult = ReturnType<typeof useAnalytical_FTask_Tree_CountQuery>;
export type Analytical_FTask_Tree_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_FTask_Tree_CountLazyQuery>;
export type Analytical_FTask_Tree_CountQueryResult = Apollo.QueryResult<Types.Analytical_FTask_Tree_CountQuery, Types.Analytical_FTask_Tree_CountQueryVariables>;
export const Analytical_ITask_Tree_CountDocument = gql`
    query Analytical_ITask_Tree_Count($where: analytical_ITask_Tree_Count_bool_exp) @api(name: generalHasura) {
  analytical_ITask_Tree_Count(where: $where) {
    Facility_Id
    Facility_Name
    Facility_Type
    On_Time_Tasks
    Overdue_Tasks
    Total_Open_Tasks
    WorkSpace_Id
    WorkSpace_Name
    Request_Type
  }
}
    `;

/**
 * __useAnalytical_ITask_Tree_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Tree_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Tree_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Tree_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_ITask_Tree_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_ITask_Tree_CountQuery, Types.Analytical_ITask_Tree_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Tree_CountQuery, Types.Analytical_ITask_Tree_CountQueryVariables>(Analytical_ITask_Tree_CountDocument, options);
      }
export function useAnalytical_ITask_Tree_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Tree_CountQuery, Types.Analytical_ITask_Tree_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Tree_CountQuery, Types.Analytical_ITask_Tree_CountQueryVariables>(Analytical_ITask_Tree_CountDocument, options);
        }
export type Analytical_ITask_Tree_CountQueryHookResult = ReturnType<typeof useAnalytical_ITask_Tree_CountQuery>;
export type Analytical_ITask_Tree_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Tree_CountLazyQuery>;
export type Analytical_ITask_Tree_CountQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Tree_CountQuery, Types.Analytical_ITask_Tree_CountQueryVariables>;
import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_AsTask_Classification_CountDocument = gql`
    query Analytical_ASTask_Classification_Count($where: analytical_ASTask_Classification_Count_bool_exp) @api(name: generalHasura) {
  analytical_ASTask_Classification_Count(where: $where) {
    Priority_Code
    Request_Type
    TaskType
    Task_Total
    language
    Priority
    Request_Type_Code
    WorkSpace_Name
    WorkSpace_Id
  }
}
    `;

/**
 * __useAnalytical_AsTask_Classification_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_AsTask_Classification_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_AsTask_Classification_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_AsTask_Classification_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_AsTask_Classification_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_AsTask_Classification_CountQuery, Types.Analytical_AsTask_Classification_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_AsTask_Classification_CountQuery, Types.Analytical_AsTask_Classification_CountQueryVariables>(Analytical_AsTask_Classification_CountDocument, options);
      }
export function useAnalytical_AsTask_Classification_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_AsTask_Classification_CountQuery, Types.Analytical_AsTask_Classification_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_AsTask_Classification_CountQuery, Types.Analytical_AsTask_Classification_CountQueryVariables>(Analytical_AsTask_Classification_CountDocument, options);
        }
export type Analytical_AsTask_Classification_CountQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Classification_CountQuery>;
export type Analytical_AsTask_Classification_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_AsTask_Classification_CountLazyQuery>;
export type Analytical_AsTask_Classification_CountQueryResult = Apollo.QueryResult<Types.Analytical_AsTask_Classification_CountQuery, Types.Analytical_AsTask_Classification_CountQueryVariables>;
export const Analytical_FTask_Classification_CountDocument = gql`
    query Analytical_FTask_Classification_Count($where: analytical_FTask_Classification_Count_bool_exp) @api(name: generalHasura) {
  analytical_FTask_Classification_Count(where: $where) {
    Priority
    Priority_Code
    Request_Type
    Request_Type_Code
    TaskType
    Task_Total
    language
    WorkSpace_Name
    WorkSpace_Id
  }
}
    `;

/**
 * __useAnalytical_FTask_Classification_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_FTask_Classification_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_FTask_Classification_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_FTask_Classification_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_FTask_Classification_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_FTask_Classification_CountQuery, Types.Analytical_FTask_Classification_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_FTask_Classification_CountQuery, Types.Analytical_FTask_Classification_CountQueryVariables>(Analytical_FTask_Classification_CountDocument, options);
      }
export function useAnalytical_FTask_Classification_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_FTask_Classification_CountQuery, Types.Analytical_FTask_Classification_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_FTask_Classification_CountQuery, Types.Analytical_FTask_Classification_CountQueryVariables>(Analytical_FTask_Classification_CountDocument, options);
        }
export type Analytical_FTask_Classification_CountQueryHookResult = ReturnType<typeof useAnalytical_FTask_Classification_CountQuery>;
export type Analytical_FTask_Classification_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_FTask_Classification_CountLazyQuery>;
export type Analytical_FTask_Classification_CountQueryResult = Apollo.QueryResult<Types.Analytical_FTask_Classification_CountQuery, Types.Analytical_FTask_Classification_CountQueryVariables>;
export const Analytical_ITask_Classification_CountDocument = gql`
    query Analytical_ITask_Classification_Count($where: analytical_ITask_Classification_Count_bool_exp) @api(name: generalHasura) {
  analytical_ITask_Classification_Count(where: $where) {
    Is_Overdue
    Request_Type
    Request1_Type
    Request1_Type_Code
    TaskType
    Task_Total
    WorkSpace_Id
    WorkSpace_Name
    language
  }
}
    `;

/**
 * __useAnalytical_ITask_Classification_CountQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Classification_CountQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Classification_CountQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Classification_CountQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_ITask_Classification_CountQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_ITask_Classification_CountQuery, Types.Analytical_ITask_Classification_CountQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Classification_CountQuery, Types.Analytical_ITask_Classification_CountQueryVariables>(Analytical_ITask_Classification_CountDocument, options);
      }
export function useAnalytical_ITask_Classification_CountLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Classification_CountQuery, Types.Analytical_ITask_Classification_CountQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Classification_CountQuery, Types.Analytical_ITask_Classification_CountQueryVariables>(Analytical_ITask_Classification_CountDocument, options);
        }
export type Analytical_ITask_Classification_CountQueryHookResult = ReturnType<typeof useAnalytical_ITask_Classification_CountQuery>;
export type Analytical_ITask_Classification_CountLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Classification_CountLazyQuery>;
export type Analytical_ITask_Classification_CountQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Classification_CountQuery, Types.Analytical_ITask_Classification_CountQueryVariables>;
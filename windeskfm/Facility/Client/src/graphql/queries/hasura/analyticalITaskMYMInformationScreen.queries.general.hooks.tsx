import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_ITask_Mym_Information_ScreenDocument = gql`
    query Analytical_ITask_MYM_Information_Screen($where: analytical_ITask_MYM_Information_Screen_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_ITask_MYM_Information_Screen(
    where: $where
    limit: $limit
    offset: $offset
  ) {
    Event
    Event_Code
    FXPP_End_Date
    FXPP_Error_Score
    FXPP_Expected_Date
    FXPP_On_Time
    FXPP_Start_Date
    RSPP_End_Date
    RSPP_Expected_Date
    RSPP_On_Time
    RSPP_Start_Date
    Request_Type
    Service
    Service_Code
    State_Type
    Task_Code
    Task_CreatedDate
    Task_EndDate
    Task_Id
    Type
    WorkSpace_Id
    WorkSpace_Name
  }
  analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_ITask_Mym_Information_ScreenQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Mym_Information_ScreenQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Mym_Information_ScreenQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Mym_Information_ScreenQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_ITask_Mym_Information_ScreenQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_ITask_Mym_Information_ScreenQuery, Types.Analytical_ITask_Mym_Information_ScreenQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Mym_Information_ScreenQuery, Types.Analytical_ITask_Mym_Information_ScreenQueryVariables>(Analytical_ITask_Mym_Information_ScreenDocument, options);
      }
export function useAnalytical_ITask_Mym_Information_ScreenLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Mym_Information_ScreenQuery, Types.Analytical_ITask_Mym_Information_ScreenQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Mym_Information_ScreenQuery, Types.Analytical_ITask_Mym_Information_ScreenQueryVariables>(Analytical_ITask_Mym_Information_ScreenDocument, options);
        }
export type Analytical_ITask_Mym_Information_ScreenQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_ScreenQuery>;
export type Analytical_ITask_Mym_Information_ScreenLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_ScreenLazyQuery>;
export type Analytical_ITask_Mym_Information_ScreenQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Mym_Information_ScreenQuery, Types.Analytical_ITask_Mym_Information_ScreenQueryVariables>;
export const Analytical_ITask_Mym_Information_Screen_AggregateDocument = gql`
    query Analytical_ITask_MYM_Information_Screen_aggregate($where: analytical_ITask_MYM_Information_Screen_bool_exp!) @api(name: generalHasura) {
  total: analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
    aggregate {
      count
    }
  }
  success: analytical_ITask_MYM_Information_Screen_aggregate(
    where: {_and: [$where, {RSPP_On_Time: {_eq: 1}}]}
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_ITask_Mym_Information_Screen_AggregateQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Mym_Information_Screen_AggregateQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Mym_Information_Screen_AggregateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Mym_Information_Screen_AggregateQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_ITask_Mym_Information_Screen_AggregateQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_AggregateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Mym_Information_Screen_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_AggregateDocument, options);
      }
export function useAnalytical_ITask_Mym_Information_Screen_AggregateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_AggregateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Mym_Information_Screen_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_AggregateDocument, options);
        }
export type Analytical_ITask_Mym_Information_Screen_AggregateQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_AggregateQuery>;
export type Analytical_ITask_Mym_Information_Screen_AggregateLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_AggregateLazyQuery>;
export type Analytical_ITask_Mym_Information_Screen_AggregateQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Mym_Information_Screen_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_AggregateQueryVariables>;
export const Analytical_ITask_Mym_Information_Screen_Correction_AggregateDocument = gql`
    query Analytical_ITask_MYM_Information_Screen_Correction_aggregate($where: analytical_ITask_MYM_Information_Screen_bool_exp!) @api(name: generalHasura) {
  total: analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
    aggregate {
      count
    }
  }
  success: analytical_ITask_MYM_Information_Screen_aggregate(
    where: {_and: [$where, {FXPP_On_Time: {_eq: 1}}]}
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_Correction_AggregateDocument, options);
      }
export function useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_Correction_AggregateDocument, options);
        }
export type Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateQuery>;
export type Analytical_ITask_Mym_Information_Screen_Correction_AggregateLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_Correction_AggregateLazyQuery>;
export type Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Correction_AggregateQueryVariables>;
export const Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateDocument = gql`
    query Analytical_ITask_MYM_Information_Screen_Open_Calls_aggregate($where: analytical_ITask_MYM_Information_Screen_bool_exp!) @api(name: generalHasura) {
  analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery__
 *
 * To run a query within a React component, call `useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery(baseOptions: Apollo.QueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateDocument, options);
      }
export function useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryVariables>(Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateDocument, options);
        }
export type Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery>;
export type Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateLazyQueryHookResult = ReturnType<typeof useAnalytical_ITask_Mym_Information_Screen_Open_Calls_AggregateLazyQuery>;
export type Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryResult = Apollo.QueryResult<Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQuery, Types.Analytical_ITask_Mym_Information_Screen_Open_Calls_AggregateQueryVariables>;
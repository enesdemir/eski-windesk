import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_TanimiDocument = gql`
    query Analytical_Sla_Tanimi($where: analytical_Sla_Tanimi_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Tanimi(where: $where, limit: $limit, offset: $offset) {
    Active
    Category_Protocol_Code
    Escalation_Time
    Extend_Time
    Is_Escalation
    Performance_Parameter
    Performance_Parameter_Description
    Performance_Parameter_Title
    Sla_Id
    Sla_Name
    SubSla_End_State
    SubSla_Id
    SubSla_Name
    SubSla_Start_State
    SubSla_Time
    SubSla_Time_Minute
    SubSla_Time_Second
    SubSla_Time_Second_Total
    SubSla_Type
    WorkFlow_Id
    WorkFlow_Name
    Work_Space
    Work_Space_Id
  }
  analytical_Sla_Tanimi_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Sla_TanimiQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_TanimiQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_TanimiQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_TanimiQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Sla_TanimiQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_TanimiQuery, Types.Analytical_Sla_TanimiQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_TanimiQuery, Types.Analytical_Sla_TanimiQueryVariables>(Analytical_Sla_TanimiDocument, options);
      }
export function useAnalytical_Sla_TanimiLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_TanimiQuery, Types.Analytical_Sla_TanimiQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_TanimiQuery, Types.Analytical_Sla_TanimiQueryVariables>(Analytical_Sla_TanimiDocument, options);
        }
export type Analytical_Sla_TanimiQueryHookResult = ReturnType<typeof useAnalytical_Sla_TanimiQuery>;
export type Analytical_Sla_TanimiLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_TanimiLazyQuery>;
export type Analytical_Sla_TanimiQueryResult = Apollo.QueryResult<Types.Analytical_Sla_TanimiQuery, Types.Analytical_Sla_TanimiQueryVariables>;
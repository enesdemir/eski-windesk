import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Mym_Call_Center_ReportDocument = gql`
    query Analytical_MYM_Call_Center_Report($limit: Int, $offset: Int, $where: analytical_MYM_Call_Center_Report_bool_exp, $analyticalMymCallCenterReportAggregateWhere2: analytical_MYM_Call_Center_Report_bool_exp) @api(name: generalHasura) {
  analytical_MYM_Call_Center_Report(limit: $limit, offset: $offset, where: $where) {
    Call_Channel
    Call_Code
    Call_Description
    Call_Direction
    Call_Id
    Call_ResultCode
    Call_Status
    Call_VoiceRecordId
    Caller_No
    Created_Date
    Is_Sla
    Space
    Task_Code
    Task_CreatedName
    Task_CreatedReference
    Task_CreatedUserName
    Task_RequestedName
    Task_RequestedReference
    Task_RequestedUserName
    Task_Type
  }
  analytical_MYM_Call_Center_Report_aggregate(
    where: $analyticalMymCallCenterReportAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Mym_Call_Center_ReportQuery__
 *
 * To run a query within a React component, call `useAnalytical_Mym_Call_Center_ReportQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Mym_Call_Center_ReportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Mym_Call_Center_ReportQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      where: // value for 'where'
 *      analyticalMymCallCenterReportAggregateWhere2: // value for 'analyticalMymCallCenterReportAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_Mym_Call_Center_ReportQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Mym_Call_Center_ReportQuery, Types.Analytical_Mym_Call_Center_ReportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Mym_Call_Center_ReportQuery, Types.Analytical_Mym_Call_Center_ReportQueryVariables>(Analytical_Mym_Call_Center_ReportDocument, options);
      }
export function useAnalytical_Mym_Call_Center_ReportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Mym_Call_Center_ReportQuery, Types.Analytical_Mym_Call_Center_ReportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Mym_Call_Center_ReportQuery, Types.Analytical_Mym_Call_Center_ReportQueryVariables>(Analytical_Mym_Call_Center_ReportDocument, options);
        }
export type Analytical_Mym_Call_Center_ReportQueryHookResult = ReturnType<typeof useAnalytical_Mym_Call_Center_ReportQuery>;
export type Analytical_Mym_Call_Center_ReportLazyQueryHookResult = ReturnType<typeof useAnalytical_Mym_Call_Center_ReportLazyQuery>;
export type Analytical_Mym_Call_Center_ReportQueryResult = Apollo.QueryResult<Types.Analytical_Mym_Call_Center_ReportQuery, Types.Analytical_Mym_Call_Center_ReportQueryVariables>;
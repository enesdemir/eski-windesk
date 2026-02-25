import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_HelpDesk_ReportDocument = gql`
    query Analytical_HelpDesk_Report($where: analytical_HelpDesk_Report_bool_exp, $analyticalHelpDeskReportAggregateWhere2: analytical_HelpDesk_Report_bool_exp) @api(name: generalHasura) {
  analytical_HelpDesk_Report(where: $where) {
    Appointment_Date
    AssignedName
    AssignedUserName
    Block_Name
    Building_Name
    CAT4
    Closed_Date
    Created_Date
    Fix_Alarm_Status
    Fix_Realised_Time
    Fix_Realised_Time_Minute
    Fix_Remaining_Time
    Fix_Remaining_Time_Minute
    Fix_Required_Time
    Fix_Required_Time_Minute
    Fix_SubSla_End_Date
    Fix_SubSla_Expected_End_Time
    Fix_SubSla_Start_Date
    Floor_Name
    Response_Realised_Time
    Response_Realised_Time_Minute
    Response_Remaining_Time
    Response_Remaining_Time_Minute
    Response_Required_Time
    Response_Required_Time_Minute
    Response_SubSla_End_Date
    Response_SubSla_Expected_End_Time
    Response_SubSla_Start_Date
    RootCause
    RootCause_Description
    Space_Code
    Space_Name
    State_Name
    State_Type
    Task_Code
    Task_CreatedName
    Task_CreatedUserName
    Task_Description
    Task_Priority_Name
    Task_RequestedName
    Task_RequestedUserName
    Task_TimeZone
    On_Approval
  }
  analytical_HelpDesk_Report_aggregate(
    where: $analyticalHelpDeskReportAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_HelpDesk_ReportQuery__
 *
 * To run a query within a React component, call `useAnalytical_HelpDesk_ReportQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_HelpDesk_ReportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_HelpDesk_ReportQuery({
 *   variables: {
 *      where: // value for 'where'
 *      analyticalHelpDeskReportAggregateWhere2: // value for 'analyticalHelpDeskReportAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_HelpDesk_ReportQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_HelpDesk_ReportQuery, Types.Analytical_HelpDesk_ReportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_HelpDesk_ReportQuery, Types.Analytical_HelpDesk_ReportQueryVariables>(Analytical_HelpDesk_ReportDocument, options);
      }
export function useAnalytical_HelpDesk_ReportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_HelpDesk_ReportQuery, Types.Analytical_HelpDesk_ReportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_HelpDesk_ReportQuery, Types.Analytical_HelpDesk_ReportQueryVariables>(Analytical_HelpDesk_ReportDocument, options);
        }
export type Analytical_HelpDesk_ReportQueryHookResult = ReturnType<typeof useAnalytical_HelpDesk_ReportQuery>;
export type Analytical_HelpDesk_ReportLazyQueryHookResult = ReturnType<typeof useAnalytical_HelpDesk_ReportLazyQuery>;
export type Analytical_HelpDesk_ReportQueryResult = Apollo.QueryResult<Types.Analytical_HelpDesk_ReportQuery, Types.Analytical_HelpDesk_ReportQueryVariables>;
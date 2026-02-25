import gql from "graphql-tag";

export const HELPDESK_REPORT_DATA = gql`
  query Analytical_HelpDesk_Report(
    $where: analytical_HelpDesk_Report_bool_exp
    $analyticalHelpDeskReportAggregateWhere2: analytical_HelpDesk_Report_bool_exp
  ) @api(name: generalHasura) {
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
    analytical_HelpDesk_Report_aggregate(where: $analyticalHelpDeskReportAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

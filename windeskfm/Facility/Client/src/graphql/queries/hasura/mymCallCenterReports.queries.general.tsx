import gql from "graphql-tag";

export const MYM_CALL_CENTER_REPORTS = gql`
  query Analytical_MYM_Call_Center_Report(
    $limit: Int
    $offset: Int
    $where: analytical_MYM_Call_Center_Report_bool_exp
    $analyticalMymCallCenterReportAggregateWhere2: analytical_MYM_Call_Center_Report_bool_exp
  ) @api(name: generalHasura) {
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
    analytical_MYM_Call_Center_Report_aggregate(where: $analyticalMymCallCenterReportAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

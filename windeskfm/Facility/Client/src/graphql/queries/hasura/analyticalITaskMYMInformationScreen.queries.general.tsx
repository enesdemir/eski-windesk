import gql from "graphql-tag";

export const ANALYTICAL_ITASK_MYM_INFORMATION_SCREEN = gql`
query Analytical_ITask_MYM_Information_Screen($where: analytical_ITask_MYM_Information_Screen_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_ITask_MYM_Information_Screen(where: $where, limit: $limit, offset: $offset) {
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

export const ANALYTICAL_ITASK_MYM_INFORMATION_SCREEN_AGGREGATE = gql`
  query Analytical_ITask_MYM_Information_Screen_aggregate(
    $where: analytical_ITask_MYM_Information_Screen_bool_exp!
  ) @api(name: generalHasura) {
    total: analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
      aggregate {
        count
      }
    }
    success: analytical_ITask_MYM_Information_Screen_aggregate(
      where: {
        _and: [
          $where,
          { RSPP_On_Time: { _eq: 1 } }
        ]
      }
    ) {
      aggregate {
        count
      }
    }
  }
`;

export const ANALYTICAL_ITASK_MYM_INFORMATION_SCREEN_CORRECTION_AGGREGATE = gql`
  query Analytical_ITask_MYM_Information_Screen_Correction_aggregate(
    $where: analytical_ITask_MYM_Information_Screen_bool_exp!
  ) @api(name: generalHasura) {
    total: analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
      aggregate {
        count
      }
    }
    success: analytical_ITask_MYM_Information_Screen_aggregate(
      where: {
        _and: [
          $where,
          { FXPP_On_Time: { _eq: 1 } }
        ]
      }
    ) {
      aggregate {
        count
      }
    }
  }
`;

export const ANALYTICAL_ITASK_MYM_INFORMATION_SCREEN_OPEN_CALLS_AGGREGATE = gql`
  query Analytical_ITask_MYM_Information_Screen_Open_Calls_aggregate(
    $where: analytical_ITask_MYM_Information_Screen_bool_exp!
  ) @api(name: generalHasura) {
    analytical_ITask_MYM_Information_Screen_aggregate(where: $where) {
      aggregate {
        count
      }
    }
  }
`;

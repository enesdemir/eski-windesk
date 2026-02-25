import gql from "graphql-tag";

export const HELP_DESK_HASURASEARCH_TECHNICAL_HELP_DESK = gql`
  query Analytical_Search_TechnicalHelpDesk(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_TechnicalHelpDesk_order_by!]
    $where: analytical_Search_TechnicalHelpDesk_bool_exp
    $analyticalSearchTechnicalHelpDeskAggregateWhere2: analytical_Search_TechnicalHelpDesk_bool_exp
  ) @api(name: generalHasura) {
    analytical_Search_TechnicalHelpDesk(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Assigned_Group
      Assigned_Group_Id
      Assigned_User
      Assigned_User_Reference
      CreatedAt
      Location
      Location_Id
      No
      Priority
      Priority_Code
      RequestedBy
      RequestedBy_Reference
      SLA_Due_Date
      SR_No
      Status1
      Status1_Id
      Status2
      Status2_Id
      Summary
      Task_Id
      Topic
      Topic_Code
      Type
      Type_Code
      WorkSpace
      WorkSpace_Id
    }
    analytical_Search_TechnicalHelpDesk_aggregate(where: $analyticalSearchTechnicalHelpDeskAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

export const HELP_DESK_HASURASEARCH_SUPPORT_HELP_DESK = gql`
  query Analytical_Search_SupportHelpDesk(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_SupportHelpDesk_order_by!]
    $where: analytical_Search_SupportHelpDesk_bool_exp
    $analyticalSearchSupportHelpDeskAggregateWhere2: analytical_Search_SupportHelpDesk_bool_exp
  ) @api(name: generalHasura) {
    analytical_Search_SupportHelpDesk(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Assigned_Group
      Assigned_Group_Id
      Assigned_User
      Assigned_User_Reference
      CreatedAt
      Location
      Location_Id
      No
      Priority
      Priority_Code
      RequestedBy
      RequestedBy_Reference
      SLA_Due_Date
      SR_No
      Status1
      Status1_Id
      Status2
      Status2_Id
      Summary
      Task_Id
      Topic
      Topic_Code
      Type
      Type_Code
      WorkSpace
      WorkSpace_Id
    }
    analytical_Search_SupportHelpDesk_aggregate(where: $analyticalSearchSupportHelpDeskAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

export const HELP_DESK_HASURASEARCH_OPERATION_CENTER = gql`
  query Analytical_Search_OperationCenter(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_OperationCenter_order_by!]
    $where: analytical_Search_OperationCenter_bool_exp
    $analytical_Search_OperationCenterAggregateWhere2: analytical_Search_OperationCenter_bool_exp
  ) @api(name: generalHasura) {
    analytical_Search_OperationCenter(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Assigned_Group
      Assigned_Group_Id
      Assigned_User
      Assigned_User_Reference
      CreatedAt
      Location
      Location_Id
      No
      Priority
      Priority_Code
      RequestedBy
      RequestedBy_Reference
      SLA_Due_Date
      SR_No
      Status1
      Status1_Id
      Status2
      Status2_Id
      Summary
      Task_Id
      Topic
      Topic_Code
      Type
      Type_Code
      WorkSpace
      WorkSpace_Id
      __typename
    }
    analytical_Search_OperationCenter_aggregate(where: $analytical_Search_OperationCenterAggregateWhere2) {
      aggregate {
        count
        __typename
      }
      __typename
    }
  }
`;

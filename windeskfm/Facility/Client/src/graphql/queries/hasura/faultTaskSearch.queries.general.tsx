import gql from "graphql-tag";

export const FAULT_TASK_HASURASEARCH_TECHNICAL_HELP_DESK = gql`
  query analytical_Search_Fault(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_Fault_order_by!]
    $where: analytical_Search_Fault_bool_exp
    $analytical_Search_FaultAggregateWhere2: analytical_Search_Fault_bool_exp
  ) @api(name: generalHasura) {
    analytical_Search_Fault(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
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
      WorkSpace
      WorkSpace_Id
      Task_Id
      Category
      Category_Code
      Component
      Request_Type
      Request_Type_Code
      Completed_Date
      __typename
    }
    analytical_Search_Fault_aggregate(where: $analytical_Search_FaultAggregateWhere2) {
      aggregate {
        count
        __typename
      }
      __typename
    }
  }
`;

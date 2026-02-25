import gql from "graphql-tag";

export const PLANNED_SUPPORT_TASK_HASURASEARCH_TECHNICAL_HELP_DESK = gql`
query analytical_Search_Support(
  $limit: Int!
  $offset: Int!
  $orderBy: [analytical_Search_Support_order_by!]
  $where: analytical_Search_Support_bool_exp
  $analytical_Search_SupportAggregateWhere2: analytical_Search_Support_bool_exp
) @api(name: generalHasura) {
  analytical_Search_Support(
    where: $where
    limit: $limit
    offset: $offset
    order_by: $orderBy
  ) {
    Assigned_Group
    Assigned_Group_Id
    Assigned_User
    Assigned_User_Reference
    CreatedAt
    No
    Priority
    Priority_Code
    RequestedBy
    RequestedBy_Reference
    Status1
    Status1_Id
    Status2
    Status2_Id
    Summary
    WorkSpace
    WorkSpace_Id
    Task_Id
    Target_End_Date
    Plan_Name
    Completed_Date
  }
  analytical_Search_Support_aggregate(
    where: $analytical_Search_SupportAggregateWhere2
  ) {
    aggregate {
      count
      __typename
    }
    __typename
  }
}

`;



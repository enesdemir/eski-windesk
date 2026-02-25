import gql from "graphql-tag";

export const ADDITIONAL_SUPPORT_TASK_HASURASEARCH_TECHNICAL_HELP_DESK = gql`
query analytical_Search_AdditionalSupport(
  $limit: Int!
  $offset: Int!
  $orderBy: [analytical_Search_AdditionalSupport_order_by!]
  $where: analytical_Search_AdditionalSupport_bool_exp
  $analytical_Search_AdditionalSupportAggregateWhere2: analytical_Search_AdditionalSupport_bool_exp
) @api(name: generalHasura) {
  analytical_Search_AdditionalSupport(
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
    Location
    Location_Id
    Request_Type
    Request_Type_Code
    SLA_Due_Date
    SR_No
    Task_Id
    Category
    Category_Code
    Completed_Date
  }
  analytical_Search_AdditionalSupport_aggregate(
    where: $analytical_Search_AdditionalSupportAggregateWhere2
  ) {
    aggregate {
      count
      __typename
    }
    __typename
  }
}

`;



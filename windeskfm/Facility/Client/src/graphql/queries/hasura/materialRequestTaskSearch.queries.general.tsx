import gql from "graphql-tag";

export const MATERIAL_REQUEST_TASK_HASURASEARCH = gql`
  query analytical_Search_MaterialRequest(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_MaterialRequest_order_by!]
    $where: analytical_Search_MaterialRequest_bool_exp
    $analytical_Search_MaterialRequestAggregateWhere2: analytical_Search_MaterialRequest_bool_exp
  ) @api(name: generalHasura) {
    analytical_Search_MaterialRequest(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Assigned_Group
      Assigned_Group_Id
      Assigned_User
      Assigned_User_Reference
      CreatedAt
      No
      RequestedBy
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
      __typename
    }
    analytical_Search_MaterialRequest_aggregate(where: $analytical_Search_MaterialRequestAggregateWhere2) {
      aggregate {
        count
        __typename
      }
      __typename
    }
  }
`;

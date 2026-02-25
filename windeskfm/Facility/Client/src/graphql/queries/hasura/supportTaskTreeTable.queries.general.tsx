import gql from "graphql-tag";

export const ANALYTICAL_GET_SUPPORT_TASKS_TREE_TABLE = gql`
  query Analytical_ASTask_Tree_Table(
    $where: analytical_ASTask_Tree_Table_bool_exp
    $limit: Int
    $offset: Int
    $orderBy: [analytical_ASTask_Tree_Table_order_by!]
    $analyticalAsTaskTreeTableAggregateWhere2: analytical_ASTask_Tree_Table_bool_exp
    $analyticalAsTaskTreeTableAggregateLimit2: Int
    $analyticalAsTaskTreeTableAggregateOffset2: Int
    $analyticalAsTaskTreeTableAggregateOrderBy2: [analytical_ASTask_Tree_Table_order_by!]
  ) @api(name: generalHasura) {
    analytical_ASTask_Tree_Table(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      Priority
      Priority_Code
      Request_Type
      Request_Type_Code
      Requested_By
      SLA_Status
      Space_Id
      Space_Name
      State_Name
      State_Type
      Target_End_Date
      Task_Code
      Task_CreatedDate
      Task_Id
      Type
      Task_TimeZone
      WorkSpace_Name
      WorkSpace_Id
    }

    analytical_ASTask_Tree_Table_aggregate(
      where: $analyticalAsTaskTreeTableAggregateWhere2
      limit: $analyticalAsTaskTreeTableAggregateLimit2
      offset: $analyticalAsTaskTreeTableAggregateOffset2
      order_by: $analyticalAsTaskTreeTableAggregateOrderBy2
    ) {
      aggregate {
        count
      }
    }
  }
`;

export const ANALYTICAL_GET_TECHNICAL_TASKS_TREE_TABLE = gql`
  query Analytical_FTask_Tree_Table(
    $where: analytical_FTask_Tree_Table_bool_exp
    $orderBy: [analytical_FTask_Tree_Table_order_by!]
    $offset: Int
    $limit: Int
    $analyticalFTaskTreeTableAggregateWhere2: analytical_FTask_Tree_Table_bool_exp
  ) @api(name: generalHasura) {
    analytical_FTask_Tree_Table(where: $where, order_by: $orderBy, offset: $offset, limit: $limit) {
      Priority
      Priority_Code
      Request_Type
      Request_Type_Code
      Requested_By
      SLA_Status
      Space_Id
      Space_Name
      State_Name
      State_Type
      Target_End_Date
      Task_Code
      Task_CreatedDate
      Task_Id
      Type
      Task_TimeZone
      WorkSpace_Name
      WorkSpace_Id
    }
    analytical_FTask_Tree_Table_aggregate(where: $analyticalFTaskTreeTableAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

export const ANALYTICAL_GET_HELPDESK_TASKS_TREE_TABLE = gql`
query Analytical_ITask_Tree_Table(
  $where: analytical_ITask_Tree_Table_bool_exp
  $limit: Int
  $offset: Int
  $orderBy: [analytical_ITask_Tree_Table_order_by!]
  $analyticalITaskTreeTableAggregateWhere2: analytical_ITask_Tree_Table_bool_exp
) @api(name: generalHasura){
  analytical_ITask_Tree_Table(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
    Priority_Code
    Request_Type4
    Request_Type4_Code
    Requested_By
    SLA_Status
    SLA_Status_Type
    Space_Id
    Space_Name
    State_Name
    State_Type
    Target_End_Date
    Task_Code
    Task_CreatedDate
    Task_Id
    Priority
    Task_TimeZone
    Type
    WorkSpace_Id
    WorkSpace_Name
    Request_Type
  }
  analytical_ITask_Tree_Table_aggregate(where: $analyticalITaskTreeTableAggregateWhere2) {
    aggregate {
      count
    }
  }
}
`;

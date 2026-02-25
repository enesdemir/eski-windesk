import gql from "graphql-tag";

export const ANALYTICAL_ALL_OVERDUE_TASKS = gql`
  query Analytical_All_Overdue_Tasks(
    $where: analytical_ASTask_Tree_Table_bool_exp
    $limit: Int
    $offset: Int
    $orderBy: [analytical_ASTask_Tree_Table_order_by!]
    $analyticalAsTaskTreeTableAggregateWhere2: analytical_ASTask_Tree_Table_bool_exp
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
    analytical_ASTask_Tree_Table_aggregate(where: $analyticalAsTaskTreeTableAggregateWhere2) {
      aggregate {
        count
      }
    }
  }
`;

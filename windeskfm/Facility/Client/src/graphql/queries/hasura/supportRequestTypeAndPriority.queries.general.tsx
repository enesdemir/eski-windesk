import gql from "graphql-tag";

export const ANALYTICAL_SUPPORT_REQUEST_TYPE_PRIORITY = gql`
  query Analytical_ASTask_Classification_Count($where: analytical_ASTask_Classification_Count_bool_exp)
  @api(name: generalHasura) {
    analytical_ASTask_Classification_Count(where: $where) {
      Priority_Code
      Request_Type
      TaskType
      Task_Total
      language
      Priority
      Request_Type_Code
      WorkSpace_Name
      WorkSpace_Id
    }
  }
`;

export const ANALYTICAL_TECHNICAL_REQUEST_TYPE_PRIORITY = gql`
  query Analytical_FTask_Classification_Count($where: analytical_FTask_Classification_Count_bool_exp)
  @api(name: generalHasura) {
    analytical_FTask_Classification_Count(where: $where) {
      Priority
      Priority_Code
      Request_Type
      Request_Type_Code
      TaskType
      Task_Total
      language
      WorkSpace_Name
      WorkSpace_Id
    }
  }
`;

export const ANALYTICAL_HELPDESK_REQUEST_TYPE_PRIORITY = gql`
  query Analytical_ITask_Classification_Count($where: analytical_ITask_Classification_Count_bool_exp)
  @api(name: generalHasura) {
    analytical_ITask_Classification_Count(where: $where) {
      Is_Overdue
      Request_Type
      Request1_Type
      Request1_Type_Code
      TaskType
      Task_Total
      WorkSpace_Id
      WorkSpace_Name
      language
    }
  }
`;

import gql from "graphql-tag";

export const ANALYTICAL_GET_ALL_TASKS_COUNT = gql`
  query Analytical_ASTask_Tree_Count($where: analytical_ASTask_Tree_Count_bool_exp) @api(name: generalHasura) {
    analytical_ASTask_Tree_Count(where: $where) {
      Facility_Id
      Facility_Name
      Facility_Type
      On_Time_Tasks
      Overdue_Tasks
      Total_Open_Tasks
      WorkSpace_Name
      WorkSpace_Id
    }
  }
`;

export const ANALYTICAL_GET_ALL_TECHNICAL_TASKS_COUNT = gql`
  query Analytical_FTask_Tree_Count($where: analytical_FTask_Tree_Count_bool_exp) @api(name: generalHasura) {
    analytical_FTask_Tree_Count(where: $where) {
      Facility_Id
      Facility_Name
      Facility_Type
      On_Time_Tasks
      Overdue_Tasks
      Total_Open_Tasks
      WorkSpace_Name
      WorkSpace_Id
    }
  }
`;

export const ANALYTICAL_GET_ALL_HELPDESK_TASKS_COUNT = gql`
  query Analytical_ITask_Tree_Count($where: analytical_ITask_Tree_Count_bool_exp) @api(name: generalHasura) {
    analytical_ITask_Tree_Count(where: $where) {
      Facility_Id
      Facility_Name
      Facility_Type
      On_Time_Tasks
      Overdue_Tasks
      Total_Open_Tasks
      WorkSpace_Id
      WorkSpace_Name
      Request_Type
    }
  }
`;

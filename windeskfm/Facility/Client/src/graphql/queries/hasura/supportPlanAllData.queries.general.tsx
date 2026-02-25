import gql from "graphql-tag";

export const SUPPORT_PLAN_ALL_TASK_DATA= gql`
query SupportPlanTaskQuery($where: brdg_Support_Planed_bool_exp) @api(name: generalHasura){
    brdg_Support_Planed(where: $where) {
      PlanedDate_End
      PlanedDate_Start
      SupportMain_EndDate
      SupportTask_Code
      SupportMain_Status
      SupportMain_StartDate
      SupportMain_Name
      TaskStatus
      SupportTask_No
      SupportTask_Id
      SupportMain_WorkSpace
      SupportMain_Id
      WorkSpace_Name
      TaskEndDate
      TaskStartDate
      Is_Overdue
    }
  }

`;

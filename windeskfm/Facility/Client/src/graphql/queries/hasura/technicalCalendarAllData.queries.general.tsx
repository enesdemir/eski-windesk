import gql from "graphql-tag";

export const MAINTENANCE_PLAN_ALL_DATA_CALENDAR = gql`
  query Brdg_Maintenance_Planed($where: brdg_Maintenance_Planed_bool_exp) @api(name: generalHasura) {
    brdg_Maintenance_Planed(where: $where) {
      Is_Overdue
      MaintenanceMain_EndDate
      MaintenanceMain_Id
      MaintenanceMain_Name
      MaintenanceMain_StartDate
      MaintenanceMain_Status
      MaintenanceMain_WorkSpace
      MaintenanceTask_Code
      MaintenanceTask_Id
      MaintenanceTask_No
      PlanedDate_End
      PlanedDate_Start
      TaskEndDate
      TaskStartDate
      TaskStatus
      WorkSpace_Name
    }
  }
`;

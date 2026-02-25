import gql from "graphql-tag";

export const CREATE_MAINTENANCE_PLAN = gql`
  mutation CreateMaintenancePlan($createMaintenanceInput: CreateWorkSpaceMaintenanceMainInput!) @api(name: workspace) {
    createMaintenancePlan(createMaintenanceInput: $createMaintenanceInput) {
      id
      labels
      key
    }
  }
`;

export const DELETE_MAINTENANCE_PLAN_AND_RELATIONS = gql`
  mutation RollbackMaintenancePlanCreation($workSpaceMaintenanceMainId: Int) @api(name: workspace) {
    rollbackMaintenancePlanCreation(WorkSpaceMaintenanceMainId: $workSpaceMaintenanceMainId) {
      message
      status
    }
  }
`;

export const CANCEL_MAINTENANCE_PLAN = gql`
  mutation CancelMaintenancePlans($maintenanceMainIds: [Int]) @api(name: workspace) {
    cancelMaintenancePlans(MaintenanceMainIds: $maintenanceMainIds) {
      status
      message
    }
  }
`;

export const UPDATE_MAINTENANCE_PLAN = gql`
  mutation UpdateMaintenancePlan($updateMaintenancePlanInput: UpdateMaintenancePlanInput) @api(name: workspace) {
    updateMaintenancePlan(updateMaintenancePlanInput: $updateMaintenancePlanInput) {
      status
      message
    }
  }
`;

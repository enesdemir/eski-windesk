import gql from "graphql-tag";

export const RESCHEDULE_MAINTENANCE_TASK_SCHEDULE = gql`
  mutation RescheduleMaintenanceTask($rescheduleMaintenanceTaskInputs: RescheduleMaintenanceTaskInputs) @api(name: workspace){
  rescheduleMaintenanceTask(rescheduleMaintenanceTaskInputs: $rescheduleMaintenanceTaskInputs) {
    message
    status
  }
}
`;

export const CANCEL_MAINTENANCE_TASK_SCHEDULE = gql`
  mutation CancelATaskScheduler($schedulerId: Int) @api(name: workspace){
  cancelATaskScheduler(schedulerId: $schedulerId) {
    message
    status
  }
}
`;



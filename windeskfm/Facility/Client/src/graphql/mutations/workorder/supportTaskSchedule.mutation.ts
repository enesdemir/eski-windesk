import gql from "graphql-tag";

export const RESCHEDULE_SUPPORT_TASK_SCHEDULE = gql`
  mutation RescheduleSupportTask($rescheduleSupportTaskInputs: RescheduleSupportTaskInputs) @api(name: workspace){
  rescheduleSupportTask(rescheduleSupportTaskInputs: $rescheduleSupportTaskInputs) {
    message
    status
  }
}
`;

// export const CANCEL_SUPPORT_TASK_SCHEDULE = gql`
//   mutation CancelATaskScheduler($schedulerId: Int) @api(name: workspace) {
//     cancelATaskScheduler(schedulerId: $schedulerId) {
//       message
//       status
//     }
//   }
// `;

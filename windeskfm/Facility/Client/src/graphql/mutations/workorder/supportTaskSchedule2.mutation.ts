import gql from "graphql-tag";

export const CANCEL_SUPPORT_TASK_SCHEDULE = gql`
  mutation CancelASupportTaskScheduler($schedulerId: Int) @api(name: workspace) {
    cancelASupportTaskScheduler(schedulerId: $schedulerId) {
      message
      status
    }
  }
`;

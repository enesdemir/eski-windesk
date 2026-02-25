import gql from "graphql-tag";
export const UPDATE_TASK_SUB_SLA_DELIVERED_TIME_EXTENTION = gql`
mutation updateTaskSubSlaDeliveredTime($updateTaskInput: UpdateTaskInput!) @api(name: workspace) {
  update(updateTaskInput: $updateTaskInput) {
    id
  }
}
`;


import gql from "graphql-tag";

export const GET_TASK_HISTORY = gql`
  query GetTasksAndStateHistories($taskId: String!) @api(name: workspace) {
    getTasksAndStateHistories(taskId: $taskId) {
      createdAt
    }
  }
`;



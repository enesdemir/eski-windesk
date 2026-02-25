import gql from "graphql-tag";

export const UPDATE_TASK_TYPE_PROPERTY = gql`
  mutation UpdateTaskTypeProperties($updateTaskTypeProperties: UpdateTaskTypePropertiesInput!) @api(name: workspace) {
    updateTaskTypeProperties(updateTaskTypeProperties: $updateTaskTypeProperties) {
      id
    }
  }
`;

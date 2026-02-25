import gql from "graphql-tag";
export const CREATE_ADDITIONAL_SERVICE_TASK = gql`
  mutation Create_Additional_Service_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
    create(createTaskInput: $createTaskInput) {
      id
      key
      taskCode
      taskNo
    }
  }
`;
export const RESOURCE_REQUEST_ADDITIONAL_SERVICE_TASK = gql`
  mutation Resource_Request_Additional_Service_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
    create(createTaskInput: $createTaskInput) {
      id
      key
      taskCode
      taskNo
    }
  }
`;

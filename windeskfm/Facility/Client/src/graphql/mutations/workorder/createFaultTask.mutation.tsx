import gql from "graphql-tag";
export const CREATE_FAULT_TASK = gql`
  mutation Create_Fault_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
    create(createTaskInput: $createTaskInput) {
      id
      key
      taskCode
      taskNo
    }
  }
`;
export const MATERIAL_REQUEST_FAULT_TASK = gql`
  mutation Material_Request_Fault_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
    create(createTaskInput: $createTaskInput) {
      id
      key
      taskCode
      taskNo
    }
  }
`;

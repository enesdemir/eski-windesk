import gql from "graphql-tag";
export const CREATE_ISSUE_TASK = gql`
  mutation Create_Issue_Task($createTaskInput: CreateTaskInput!) @api(name: workspace) {
    create(createTaskInput: $createTaskInput) {
      id
      key
      taskCode
      taskNo
    }
  }
`;

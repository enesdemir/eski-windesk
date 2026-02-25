import gql from "graphql-tag";

export const DELETE_NODE_FROM_TASK= gql`
  mutation DeleteNodeFromTask($deleteNodeFromTaskInput: [DeleteNodeFromTaskInput]!)@api(name: workspace) {
  deleteNodeFromTask(deleteNodeFromTaskInput: $deleteNodeFromTaskInput){
    success
  }
}
`;
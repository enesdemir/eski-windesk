import gql from "graphql-tag";

export const CREATE_WORKFLOW = gql`
mutation CreateWorkFlow($createWorkFlowInput: CreateWorkFlowInput!) @api(name:workspace) {
  createWorkFlow(createWorkFlowInput: $createWorkFlowInput) {
    nodeMainProperties {
      key
      name
    }
  }
}
`
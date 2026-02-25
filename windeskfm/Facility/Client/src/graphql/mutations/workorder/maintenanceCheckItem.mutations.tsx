import gql from "graphql-tag";

export const CREATE_MAINTENANCE_CHECK_ITEM = gql`
mutation AddChecksToMaintenanceNodes($addChecksToMaintenanceNodesInput: AddChecksToMaintenanceNodesInput!) @api(name: workspace) {
  addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput: $addChecksToMaintenanceNodesInput) {
    message
    status
  }
}
`
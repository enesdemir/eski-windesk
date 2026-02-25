import gql from "graphql-tag";

export const CREATE_SUPPORT_CHECK_ITEM = gql`
  mutation AddChecksToSupportNodes($addChecksToSupportNodesInput: AddChecksToSupportNodesInput) @api(name: workspace) {
    addChecksToSupportNodes(addChecksToSupportNodesInput: $addChecksToSupportNodesInput) {
      status
      message
    }
  }
`;

import gql from "graphql-tag";

export const ADD_REQUEST_TYPE_TO_WORKSPACE_RESOURCES = gql`
  mutation AddRequestTypeToWorkSpaceResources($idCodeArrayInput: IdCodeArrayInput!) @api(name: workspace) {
    addRequestTypeToWorkSpaceResources(idCodeArrayInput: $idCodeArrayInput) {
      id
      isDeleted
      labels
    }
  }
`;

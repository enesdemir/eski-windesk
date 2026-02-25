import gql from "graphql-tag";

export const DELETE_REQUEST_TYPE_FROM_WORKSPACE_RESOURCES = gql`
  mutation DeleteRequestTypeFromWorkSpaceResources($idCodeArrayInput: IdCodeArrayInput!) @api(name: workspace) {
    deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput: $idCodeArrayInput) {
      id
      isCanceled
      isDeleted
    }
  }
`;

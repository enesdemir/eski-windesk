import gql from "graphql-tag";

export const CREATE_MAPPED_SPACE = gql`
  mutation CreateMappedSpace($createMappedSpaceInput: CreateMappedSpaceInput!) @api(name: facility) {
    createMappedSpace(createMappedSpaceInput: $createMappedSpaceInput) {
      name
    }
  }
`;
export const DELETE_MAPPED_SPACE = gql`
  mutation DeleteMappedSpace($deleteMappedSpaceInput: DeleteMappedSpaceInput!) @api(name: facility) {
    deleteMappedSpace(deleteMappedSpaceInput: $deleteMappedSpaceInput) {
      name
    }
  }
`;

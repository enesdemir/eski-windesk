import gql from "graphql-tag";

export const UPDATE_WORKSPACE_GENERAL = gql`
mutation UpdateWorkSpaces($where: WorkSpaceWhere, $update: WorkSpaceUpdateInput) @api(name: generalWorkspace) {
    updateWorkSpaces(where: $where, update: $update) {
      __typename
    }
  }
  
`;
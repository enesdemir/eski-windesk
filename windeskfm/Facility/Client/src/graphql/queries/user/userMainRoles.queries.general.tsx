import gql from "graphql-tag";

export const GET_WORKSPACE_ROLES = gql`
  query MainRolesNodes($where: MainRoleWhere) @api(name: generalUser) {
    mainRolesNodes {
      name
      childrenOfMainNode(where: $where) {
        name
        uid
        referenceId
      }
    }
  }
`;

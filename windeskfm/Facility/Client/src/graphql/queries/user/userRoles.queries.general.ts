import gql from "graphql-tag";

export const GET_ALL_USER_ROLES = gql`
query Roles($where: RoleWhere) @api(name: generalUser) {
  roles(where: $where) {
    name
    displayName
    key
    realm
  }
}
`;
import gql from "graphql-tag";

export const GET_SIGNING_AUTHORITIES = gql`
  query SigningAuthorities($where: SigningAuthoritiesWhere, $options: VirtualEmployeeUserOptions)
  @api(name: generalSite) {
    signingAuthorities(where: $where) {
      VirtualEmployeeUsers(options: $options) {
        email
        firstName
        isDeleted
        lastName
        name
        phone
        realm
        referenceId
        tag
        uid
      }
      authorities
      uid
    }
  }
`;

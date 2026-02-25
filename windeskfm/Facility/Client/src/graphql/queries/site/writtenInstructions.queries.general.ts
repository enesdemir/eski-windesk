import gql from "graphql-tag";

export const GET_BOARD_MEMBERS = gql`
  query BoardMembers($where: BoardMembersWhere, $options: BoardMembersOptions) @api(name: generalSite) {
    boardMembers(where: $where, options: $options) {
      VirtualEmployeeUsers {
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
      uid
      isDeleted
    }
  }
`;

export const GET_CENTRAL_PERSONNEL = gql`
  query CentralPersonnelAuthorities(
    $where: CentralPersonnelAuthoritiesWhere
    $options: CentralPersonnelAuthoritiesOptions
  ) @api(name: generalSite) {
    centralPersonnelAuthorities(where: $where, options: $options) {
      VirtualEmployeeUsers {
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
      uid
      isDeleted
    }
  }
`;

export const GET_SITE_PERSONNEL = gql`
  query SitePersonnels($where: SitePersonnelWhere, $options: SitePersonnelOptions) @api(name: generalSite) {
    sitePersonnels(where: $where, options: $options) {
      VirtualEmployeeUsers {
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
      uid
      isDeleted
    }
  }
`;

import gql from "graphql-tag";

export const CREATE_BOARD_MEMBERS = gql`
  mutation CreateBoardMembers($input: [BoardMembersCreateInput!]!) @api(name: generalSite) {
    createBoardMembers(input: $input) {
      info {
        nodesCreated
      }
    }
  }
`;

export const UPDATE_BOARD_MEMBERS = gql`
  mutation UpdateBoardMembers($where: BoardMembersWhere, $update: BoardMembersUpdateInput) @api(name: generalSite) {
    updateBoardMembers(where: $where, update: $update) {
      boardMembers {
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
          trId
          uid
        }
      }
    }
  }
`;

export const CREATE_CENTRAL_PERSONNEL = gql`
  mutation CreateCentralPersonnelAuthorities($input: [CentralPersonnelAuthoritiesCreateInput!]!)
  @api(name: generalSite) {
    createCentralPersonnelAuthorities(input: $input) {
      info {
        nodesCreated
      }
    }
  }
`;

export const UPDATE_CENTRAL_PERSONNEL_AUTHORITIES = gql`
  mutation UpdateCentralPersonnelAuthorities(
    $where: CentralPersonnelAuthoritiesWhere
    $update: CentralPersonnelAuthoritiesUpdateInput
  ) @api(name: generalSite) {
    updateCentralPersonnelAuthorities(where: $where, update: $update) {
      centralPersonnelAuthorities {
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
          trId
          uid
        }
      }
    }
  }
`;

export const CREATE_SITE_PERSONNEL = gql`
  mutation CreateSitePersonnels($input: [SitePersonnelCreateInput!]!) @api(name: generalSite) {
    createSitePersonnels(input: $input) {
      info {
        nodesCreated
      }
    }
  }
`;

export const UPDATE_SITE_PERSONNELS = gql`
  mutation UpdateSitePersonnels($where: SitePersonnelWhere, $update: SitePersonnelUpdateInput) @api(name: generalSite) {
    updateSitePersonnels(where: $where, update: $update) {
      sitePersonnels {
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
          trId
          uid
        }
      }
    }
  }
`;

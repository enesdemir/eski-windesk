import gql from "graphql-tag";

// 1) Create SigningAuthorities node (once per Site)
export const CREATE_SIGNING_AUTHORITIES = gql`
  mutation CreateSigningAuthorities($input: [SigningAuthoritiesCreateInput!]!) @api(name: generalSite) {
    createSigningAuthorities(input: $input) {
      signingAuthorities {
        uid
        authorities
        Site {
          uid
        }
      }
    }
  }
`;

// 2) Update authorities array and connect or create VirtualEmployeeUser
// - Use when adding a user to signing list (push to authorities and connectOrCreate by referenceId)
export const UPDATE_SIGNING_AUTHORITIES_WITH_CONNECT_OR_CREATE = gql`
  mutation UpdateSigningAuthorities($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput)
  @api(name: generalSite) {
    updateSigningAuthorities(where: $where, update: $update) {
      signingAuthorities {
        uid
        authorities
        VirtualEmployeeUsers {
          uid
          referenceId
          firstName
          lastName
          email
          name
          phone
          tag
          realm
          isDeleted
        }
      }
    }
  }
`;

// 3) Disconnect a VirtualEmployeeUser from SigningAuthorities
// - Use when removing a user from signing list (filter authorities on UI and disconnect here)
export const DISCONNECT_SIGNING_VIRTUAL_USER = gql`
  mutation DisconnectSigningVirtualUser($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput)
  @api(name: generalSite) {
    updateSigningAuthorities(where: $where, update: $update) {
      signingAuthorities {
        uid
        VirtualEmployeeUsers {
          uid
          referenceId
        }
        authorities
      }
    }
  }
`;

// 4) Reorder authorities array only (drag & drop scenario)
export const REORDER_SIGNING_AUTHORITIES = gql`
  mutation ReorderSigningAuthorities($where: SigningAuthoritiesWhere, $update: SigningAuthoritiesUpdateInput)
  @api(name: generalSite) {
    updateSigningAuthorities(where: $where, update: $update) {
      signingAuthorities {
        uid
        authorities
      }
    }
  }
`;

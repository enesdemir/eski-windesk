import gql from "graphql-tag";

export const UPDATE_ADDRESS = gql`
  mutation UpdateAddresses($where: AddressWhere, $update: AddressUpdateInput) @api(name: generalSite) {
    updateAddresses(where: $where, update: $update) {
      __typename
    }
  }
`;

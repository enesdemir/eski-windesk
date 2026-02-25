import gql from "graphql-tag";

export const CREATE_SITE_ADDRESS = gql`
  mutation CreateAddresses($input: [AddressCreateInput!]!) @api(name: generalSite) {
    createAddresses(input: $input) {
      __typename
    }
  }
`;

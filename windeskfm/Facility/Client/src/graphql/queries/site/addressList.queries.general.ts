import gql from "graphql-tag";

export const GET_ADDRESS = gql`
  query Addresses($where: AddressWhere) @api(name: generalSite) {
    addresses(where: $where) {
      avenue
      city
      country
      district
      Site {
        uid
        name
      }
      doorNumber
      neighborhood
      postalCode
      street
      createdAt
      uid
      isDeleted
      updatedAt
    }
  }
`;

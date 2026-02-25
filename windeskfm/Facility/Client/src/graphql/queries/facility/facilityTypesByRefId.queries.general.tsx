import gql from "graphql-tag";

export const GET_FACILITY_TYPE_BYREFID = gql`
  query CONTACTS($where: ContactWhere, $options: ContactOptions) @api(name: generalFacility) {
    contacts(where: $where, options: $options) {
      id
      name
      givenName
      warrantyGuarantorLaborByComponents {
        referenceId
        referenceLabel
      }
      givenName
    }
    contactsAggregate {
      count
    }
  }
`;

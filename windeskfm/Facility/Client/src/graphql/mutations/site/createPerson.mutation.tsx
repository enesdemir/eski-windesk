import gql from "graphql-tag";

export const CREATE_PERSON = gql`
  mutation CreatePerson($input: CreatePersonInput) @api(name: site) {
    createPerson(input: $input) {
      __typename
      data {
        TCKN
        lastName
        firstName
        periodUid
        phone
      }
    }
  }
`;

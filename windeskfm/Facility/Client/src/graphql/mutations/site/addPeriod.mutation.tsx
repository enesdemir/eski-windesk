import gql from "graphql-tag";

export const CREATE_PERIOD = gql`
  mutation CreatePeriod($input: CreatePeriodInput) @api(name: site) {
    createPeriod(input: $input) {
      __typename
      data {
        name
        spaceKey
        periodType
        startDate
        subNo
      }
    }
  }
`;

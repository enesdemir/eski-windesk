import gql from "graphql-tag";

export const CREATE_SITE = gql`
  mutation CreateSite($input: CreateSiteInput) @api(name: site) {
    createSite(input: $input) {
      data {
        name
        siteBankNumber
      }
      message
      statusCode
      success
    }
  }
`;

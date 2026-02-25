import gql from "graphql-tag";

export const CREATE_SITE = gql`
  mutation CreateSites($input: [SiteCreateInput!]!) @api(name: generalSite) {
    createSites(input: $input) {
      __typename
    }
  }
`;

export const UPDATE_SITE = gql`
  mutation UpdateSites($update: SiteUpdateInput, $where: SiteWhere) @api(name: generalSite) {
    updateSites(update: $update, where: $where) {
      __typename
    }
  }
`;

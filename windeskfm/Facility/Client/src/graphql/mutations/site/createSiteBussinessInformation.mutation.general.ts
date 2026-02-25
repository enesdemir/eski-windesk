import gql from "graphql-tag";

export const CREATE_SITE_BUSINESS_INFORMATION = gql`
  mutation CreateSiteBusinessInformations($input: [SiteBusinessInformationCreateInput!]!) @api(name: generalSite) {
    createSiteBusinessInformations(input: $input) {
      siteBusinessInformations {
        siteManager
      }
    }
  }
`;

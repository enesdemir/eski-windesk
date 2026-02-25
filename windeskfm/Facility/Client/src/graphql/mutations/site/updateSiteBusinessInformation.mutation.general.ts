import gql from "graphql-tag";

export const UPDATE_SITE_BUSINESS_INFORMATION = gql`
  mutation UpdateSiteBusinessInformations(
    $where: SiteBusinessInformationWhere
    $update: SiteBusinessInformationUpdateInput
  ) @api(name: generalSite) {
    updateSiteBusinessInformations(where: $where, update: $update) {
      siteBusinessInformations {
        uid
      }
    }
  }
`;

import gql from "graphql-tag";

export const UPDATe_SITE_SUBSCRIPTION = gql`
  mutation UpdateSiteSubscriptions($where: SiteSubscriptionWhere, $update: SiteSubscriptionUpdateInput)
  @api(name: generalSite) {
    updateSiteSubscriptions(where: $where, update: $update) {
      siteSubscriptions {
        uid
      }
    }
  }
`;

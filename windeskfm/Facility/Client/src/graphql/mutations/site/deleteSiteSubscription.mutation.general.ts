import gql from "graphql-tag";

export const DELETE_SITE_SUBSCRIPTION = gql`
  mutation DeleteSiteSubscriptions($where: SiteSubscriptionWhere, $delete: SiteSubscriptionDeleteInput)
  @api(name: generalSite) {
    deleteSiteSubscriptions(where: $where, delete: $delete) {
      nodesDeleted
    }
  }
`;

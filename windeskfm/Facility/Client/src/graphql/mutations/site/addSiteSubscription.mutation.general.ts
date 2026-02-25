import gql from "graphql-tag";

export const ADD_SITE_SUBSCRIPTION = gql`
  mutation CreateSiteSubscriptions($input: [SiteSubscriptionCreateInput!]!) @api(name: generalSite) {
    createSiteSubscriptions(input: $input) {
      siteSubscriptions {
        block
        description
        uid
      }
    }
  }
`;

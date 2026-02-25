import gql from "graphql-tag";
export const GET_SITES_GENERAL = gql`
  query Sites($where: SiteWhere, $options: SiteOptions) @api(name: generalSite) {
    sites(where: $where, options: $options) {
      emails
      name
      uid
      city
    }
  }
`;

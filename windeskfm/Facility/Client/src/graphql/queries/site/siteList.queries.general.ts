import gql from "graphql-tag";

export const GET_SITE_LIST = gql`
  query SiteList($where: SiteWhere, $options: SiteOptions) @api(name: generalSite) {
    sites(where: $where, options: $options) {
      name
      uid
      taxOffice
      emails
      managementTitle
      ownerShipStartDate
      phoneNumbers
      taxNumber
      transferDate
      contractorCompany
      avenue
      city
      country
      district
      doorNumber
      neighborhood
      postalCode
      street
      siteBankNumber
      workSpace {
        referenceId
        isDeleted
        createdAt
        canDelete
        uid
        updatedAt
      }
    }
  }
`;

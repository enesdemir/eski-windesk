import gql from "graphql-tag";

export const SITE_BUSINESS_INFORMATION = gql`
  query SiteBusinessInformations($where: SiteBusinessInformationWhere) @api(name: generalSite) {
    siteBusinessInformations(where: $where) {
      uid
      isDeleted
      managementType
      managementRegion
      heatingMethod
      meterReadingCompany
      securityCompany
      elevatorMaintenanceCompany
      legalOffice
      besCompany
      responsiblePersonnel
      siteManager
      firstKeyDeliveryDate
      landscapeArea
    }
  }
`;

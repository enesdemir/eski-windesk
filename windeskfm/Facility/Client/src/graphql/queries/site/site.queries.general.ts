import gql from "graphql-tag";

export const GET_FINANCE_SETTINGS_DATA = gql`
  query FinanceSettings($where: FinanceSettingWhere) @api(name: generalSite) {
    financeSettings(where: $where) {
      cizgiSiteId
      eyLogoDebtCustomerCode
      eyLogoServiceCustomerCode
      createdAt
      uid
      isDeleted
      onlineTaxUserName
      onlineTaxPassword
      withholdingTaxStatus
      contractStartDate
      contractEndDate
    }
  }
`;

export const GET_HUMAN_RESOURCES_SETTINGS_DATA = gql`
  query HumanResourcesSettings($where: HumanResourcesSettingWhere) @api(name: generalSite) {
    humanResourcesSettings(where: $where) {
      sgkPassword
      sgkUserName
      ssgmRegistrationNo
      bordroPlusCompanyCode
      isDeleted
      uid
    }
  }
`;

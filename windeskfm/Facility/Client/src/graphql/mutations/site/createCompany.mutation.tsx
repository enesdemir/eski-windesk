import gql from "graphql-tag";

export const CREATE_COMPANY = gql`
  mutation CreateCompany($input: CreateCompanyInput) @api(name: site) {
    createCompany(input: $input) {
      data {
        VKN_TCKN
        commercialTitle
        businessAddress
        taxOffice
        mersisNumber
        chamberRegistrationNumber
        tradeRegistryNumber
        companyType
        phone
        email
      }
      message
      success
    }
  }
`;

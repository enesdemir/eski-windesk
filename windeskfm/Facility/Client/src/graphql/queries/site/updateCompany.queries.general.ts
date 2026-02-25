import gql from "graphql-tag";

export const UPDATE_COMPANIES = gql`
  mutation UpdateCompanies($where: CompanyWhere, $update: CompanyUpdateInput) @api(name: generalSite) {
    updateCompanies(where: $where, update: $update) {
      companies {
        uid
        isDeleted
        createdAt
        updatedAt
        trId
        realm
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
        Document {
          name
          fileName
          url
        }
      }
    }
  }
`;

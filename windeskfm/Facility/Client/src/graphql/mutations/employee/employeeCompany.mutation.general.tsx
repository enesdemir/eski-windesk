import gql from "graphql-tag";

export const CREATE_EMPLOYEE_COMPANY = gql`
mutation CreateEmployeeCompanies($input: [CompanyCreateInput!]!) @api(name: generalEmployee) {
  createCompanies(input: $input) {
    info {
      nodesCreated
    }
    companies {
      uid
      name
    }
  }
}
`;

export const UPDATE_EMPLOYEE_COMPANY = gql`
mutation UpdateEmployeeCompanies($where: CompanyWhere, $update: CompanyUpdateInput) @api(name: generalEmployee) {
  updateCompanies(where: $where, update: $update) {

    companies {
      uid
      name
      isDeleted
      Logo {
        uid
        url
      }
    }
  }
}
`;

export const SOFT_DELETE_EMPLOYEE_COMPANY = gql`
mutation SoftDeleteEmployeeCompany($where: CompanyWhere) @api(name: generalEmployee) {
  updateCompanies(where: $where, update: { isDeleted: true }) {

    companies {
      uid
      name
      isDeleted
    }
  }
}
`;


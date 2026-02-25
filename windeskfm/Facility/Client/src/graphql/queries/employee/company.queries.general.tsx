import { gql } from '@apollo/client';
export const GET_EMPLOYEE_COMPANY = gql`
  query EmployeeCompanies($where: CompanyWhere) @api(name: generalEmployee) {
  companies(where: $where) {
    uid
    name
    isDeleted
    Logo {
      url
      uid
    }
  }
}
`;

export const GET_EMPLOYEES_OF_COMPANY = gql`
  query EmployeesOfCompany($where: EmployeeWhere) @api(name: generalEmployee) {
    employees(where: $where) {
      uid
      name
      email
      Company {
        uid
        name
      }
    }
  }
`;

import gql from "graphql-tag";

export const GET_EMPLOYEE_CLASSIFICATION = gql`
  query EmployeeCategories($where: EmployeeCategoryWhere) @api(name: generalUser) {
    employeeCategories(where: $where) {
      key
      name
      uid
      code
      language
      defaultRoles
    }
  }
`;

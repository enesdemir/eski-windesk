import gql from "graphql-tag";

export const EMPLOYEE_GUIDE = gql`
  query EmployeesGuide($where: EmployeeWhere, $options: EmployeeOptions) @api(name: generalEmployee) {
    employees(where: $where, options: $options) {
      name
      isDeleted
      pid
      employeeCategoryStr
      firstName
      lastName
      email
      company
      department
      jobTitle
      tag
      phone
      isActive
      uid
      tckn
      statuOfEmployee {
        name
        code
        description
        tag
      }
    }
  }
`;

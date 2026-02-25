import gql from "graphql-tag";

export const ADD_USER = gql`
  mutation AddUser($addUserInput: UserInput) @api(name: user) {
    AddUser(addUserInput: $addUserInput) {
      uid
      username
      firstName
      lastName
      email
      phone
      jobTitle
      tag
      company
      department
      isActive
      referenceId
    }
  }
`;

export const ADD_EMPLOYEE_VIRTUAL = gql`
  mutation AddEmployeeVirtual($addEmployeeInput: EmployeeInput) @api(name: user) {
    AddEmployeeVirtual(addEmployeeInput: $addEmployeeInput) {
      uid
    }
  }
`;

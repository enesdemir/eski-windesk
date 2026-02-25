import gql from "graphql-tag";

export const CREATE_EMPLOYEE_CARD_TEMPLATE = gql`
mutation CreateEmployeeCardTemplates($input: [EmployeeCardTemplateCreateInput!]!) @api(name: generalEmployee) {
  createEmployeeCardTemplates(input: $input) {
    employeeCardTemplates {
      uid
    }
  }
}
`;

export const UPDATE_EMPLOYEE_CARD_TEMPLATE = gql`
mutation UpdateEmployeeCardTemplates($where: EmployeeCardTemplateWhere, $update: EmployeeCardTemplateUpdateInput) @api(name: generalEmployee) {
  updateEmployeeCardTemplates(where: $where, update: $update) {
    employeeCardTemplates {
      templateSchema
      name
      uid
      isDeleted
      BackgroundImage {
        url
      }
    }
  }
}
`;



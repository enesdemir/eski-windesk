import gql from "graphql-tag";

export const CREATE_EMPLOYEE = gql`
  mutation EmployeeCreate($employeeInput: EmployeeInput) @api(name: employee) {
    employeeCreate(employeeInput: $employeeInput) {
      uid
      firstName
      firstName_ar
      lastName
      lastName_ar
      jobTitle
      jobTitle_ar
      tckn
      key
      pid
      pidOrder
      statuOfEmployee {
        code
      }
    }
  }
`;

export const UPDATE_EMPLOYEE = gql`
  mutation EmployeeUpdate($employeeUpdatingInput: EmployeeUpdatingInput) @api(name: employee) {
    employeeUpdate(employeeUpdatingInput: $employeeUpdatingInput) {
      uid
      firstName
      firstName_ar
      lastName
      lastName_ar
      jobTitle
      jobTitle_ar
      pid
      company
      department
      email
      phone
      employeeCategoryStr
      tckn
      imageOfEmployee {
        url
      }
      key
    }
  }
`;

export const UPDATE_USER_VIRTUAL = gql`
  mutation UpdateUserVirtual($userInput: UserInput) @api(name: employee) {
    updateUserVirtual(userInput: $userInput) {
      uid
    }
  }
`;

export const CREATE_EMPLOYEE_CARD = gql`
  mutation CreateCard($cardInput: CardInput) @api(name: employee) {
    createCard(cardInput: $cardInput) {
      uid
      cardNumber
      key
      pid
    }
  }
`;

export const UPDATE_EMPLOYEE_CARD = gql`
  mutation UpdateCard($updateCardInput: UpdateCardInput) @api(name: employee) {
  updateCard(updateCardInput: $updateCardInput) {
    uid
    key
    createdAt
    updatedAt
    description
    isActive
    canDisplay
    isDeleted
    canDelete
    pid
    cardNumber
    tag
    deactivationReason
    usingOfEmployee {
      firstName
    }
  }
}
`;
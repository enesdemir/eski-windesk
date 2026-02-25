import gql from "graphql-tag";

export const GET_EMPLOYEES = gql`
    query Employees($where: EmployeeWhere, $options: EmployeeOptions, $employeesConnectionWhere2: EmployeeWhere, $imageOfEmployeeWhere2: ImageWhere, $cardOfEmployeeWhere2: EmployeeCardWhere, $userOfEmployeeWhere2: UserWhere, $statuOfEmployeeConnectionWhere2: EmployeeStatuOfEmployeeConnectionWhere, $attachedImagesWhere2: ImageWhere, $attachedDocumentsWhere2: DocumentWhere, $workSpacesConnectionWhere2: EmployeeWorkSpacesConnectionWhere, $requestTypesConnectionWhere3: VirtualWorkSpaceRequestTypesConnectionWhere) @api(name: generalEmployee) {
  employees(where: $where, options: $options) {
    employeeCategoryStr
    company
    Company {
      uid
      name
      Logo {
        url
        uid
      }
    }
    firstName
    firstName_ar
    lastName
    lastName_ar
    jobTitle
    jobTitle_ar
    email
    department
    phone
    tag
    uid
    pid
    tckn
    gender
    imageOfEmployee(where: $imageOfEmployeeWhere2) {
      uid
      key
      url
      name
    }
    cardOfEmployee(where: $cardOfEmployeeWhere2) {
      cardNumber
      uid
    }
    userOfEmployee(where: $userOfEmployeeWhere2) {
      uid
      referenceId
    }
    statuOfEmployeeConnection(where: $statuOfEmployeeConnectionWhere2) {
      edges {
        node {
          code
          key
          name
          uid
          activePointer
        }
      }
    }
    attachedImages(where: $attachedImagesWhere2) {
      uid
      url
      key
      name
      labels
    }
    attachedDocuments(where: $attachedDocumentsWhere2) {
      uid
      url
      key
      name
      labels
    }
    workSpacesConnection(where: $workSpacesConnectionWhere2) {
      edges {
        node {
          key
          uid
          referenceId
          requestTypesConnection(where: $requestTypesConnectionWhere3) {
            edges {
              node {
                key
                uid
                referenceId
                referenceCode
                language
              }
            }
          }
        }
      }
    }
  }
  employeesConnection(where: $employeesConnectionWhere2) {
    totalCount
  }
}
`;

// TCKN bazlı çalışan kontrolü için basit bir sorgu.
// Codegen sonrasında buradan hook üretebilirsin (örn. useCheckEmployeeTcknQuery / useCheckEmployeeTcknLazyQuery).
export const CHECK_EMPLOYEE_TCKN = gql`
  query CheckEmployeeTckn($where: EmployeeWhere) @api(name: generalEmployee) {
    employees(where: $where) {
      uid
      tckn
    }
  }
`;

// Combined uniqueness check for TCKN and phone.
// - $tckn or $phone (or both) can be provided.
// - $excludeUid, düzenleme senaryosunda kendi kaydını hariç tutmak için kullanılabilir.
export const CHECK_EMPLOYEE_TCKN_PHONE = gql`
  query CheckEmployeeTcknPhone($tckn: String, $phone: String, $excludeUid: ID) @api(name: generalEmployee) {
    employees(
      where: {
        isDeleted: false
        AND: [
          { OR: [{ tckn: $tckn }, { phone: $phone }] }
          { uid_NOT: $excludeUid }
        ]
      }
    ) {
      uid
      tckn
      phone
    }
  }
`;




export const GET_EMPLOYEES_LIST = gql`
  query EmployeesList(
    $where: EmployeeWhere
    $options: EmployeeOptions
    $employeesConnectionWhere2: EmployeeWhere
    $statuOfEmployeeConnectionWhere2: EmployeeStatuOfEmployeeConnectionWhere
  ) @api(name: generalEmployee) {
    employees(where: $where, options: $options) {
      employeeCategoryStr
      company
      Company {
        uid
        name
        Logo {
          url
          uid
        }
      }
      firstName
      firstName_ar
      lastName
      lastName_ar
      jobTitle
      jobTitle_ar
      email
      department
      phone
      tag
      uid
      pid
      tckn
      gender
      statuOfEmployeeConnection(where: $statuOfEmployeeConnectionWhere2) {
        edges {
          node {
            code
            key
            name
            uid
            activePointer
          }
        }
      }
    }
    employeesConnection(where: $employeesConnectionWhere2) {
      totalCount
    }
  }
`;

export const GET_EMPLOYEE_CARD_SCHEMA = gql`
  query EmployeeCardTemplates @api(name: generalEmployee) {
    employeeCardTemplates {
      uid
      name
      templateSchema
      isDeleted
      BackgroundImage {
        url
      }
    }
  }
`;  

export const GET_EMPLOYEE_ID_CARDS = gql`
  query EmployeeIdCards($where: EmployeeCardWhere, $options: EmployeeCardOptions) @api(name: generalEmployee) {
    employeeCards(where: $where, options: $options) {
    uid
    canDelete
    canDisplay
    cardNumber
    createdAt
    description
    isActive
    isDeleted
    key
    pid
    tag
    updatedAt
    deactivationReason
    usingOfEmployee {
      uid
      phone
      name
      lastName
      firstName
      pid
      jobTitle
       Company {
        name
      }
    }
  }
  employeeCardsAggregate(where: $where) {
    count
  }
  }
`; 
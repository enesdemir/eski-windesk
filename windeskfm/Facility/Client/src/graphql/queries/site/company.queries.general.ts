import gql from "graphql-tag";

export const GET_COMPANIES = gql`
  query Companies(
    $options: CompanyOptions
    $where: CompanyWhere
    $companiesConnectionWhere2: CompanyWhere
    $companyContactPersonWhere2: CompanyContactPersonWhere
    $bankAccountWhere2: BankAccountWhere
    $bankAccountConnectionWhere2: CompanyBankAccountConnectionWhere
    $companyContactPersonConnectionWhere2: CompanyCompanyContactPersonConnectionWhere
  ) @api(name: generalSite) {
    companies(options: $options, where: $where) {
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
      BankAccount(where: $bankAccountWhere2) {
        uid
        isDeleted
        createdAt
        updatedAt
        trId
        realm
        accountName
        accountNumber
        iban
        bankName
        branchCity
        branchName
        branchCode
        openingDate
        closingDate
        faxAddress
        posType
        transactionFee
        blockedDays
        merchantNumber
        BankAccountType {
          name
          uid
          isDeleted
        }
      }
      CompanyContactPerson(where: $companyContactPersonWhere2) {
        uid
        email
        firstName
        lastName
        isDeleted
        jobTitle
        phone
      }
      Document {
        name
        url
        fileName
      }
      BankAccountConnection(where: $bankAccountConnectionWhere2) {
        totalCount
      }
      CompanyContactPersonConnection(where: $companyContactPersonConnectionWhere2) {
        totalCount
      }
    }
    companiesConnection(where: $companiesConnectionWhere2) {
      totalCount
    }
  }
`;

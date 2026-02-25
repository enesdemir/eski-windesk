import gql from "graphql-tag";
export const GET_BANK_ACCOUNTS = gql`
  query GetBankAccounts($where: BankAccountWhere) @api(name: generalSite) {
    bankAccounts(where: $where) {
      uid
      iban
      accountName
      accountNumber
      isDeleted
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
      }
    }
  }
`;

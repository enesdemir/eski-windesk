import gql from "graphql-tag";

export const UPDATE_BANK_ACCOUNT = gql`
  mutation UpdateBankAccount($where: BankAccountWhere, $update: BankAccountUpdateInput) @api(name: generalSite) {
    updateBankAccounts(where: $where, update: $update) {
      bankAccounts {
        uid
        isDeleted
        createdAt
        updatedAt
        trId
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
        BankAccountType {
          uid
          isDeleted
          name
        }
      }
    }
  }
`;

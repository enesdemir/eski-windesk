import gql from "graphql-tag";

export const CREATE_SITE_BANK_ACCOUNT = gql`
  mutation CreateSiteBankAccount($input: [BankAccountCreateInput!]!) @api(name: generalSite) {
    createBankAccounts(input: $input) {
      bankAccounts {
        bankName
        accountName
      }
    }
  }
`;

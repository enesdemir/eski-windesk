import gql from "graphql-tag";

export const CREATE_BANK_ACCOUNT_TYPE = gql`
  mutation CreateBankAccountType($input: [BankAccountTypeCreateInput!]!) @api(name: generalSite) {
    createBankAccountTypes(input: $input) {
      bankAccountTypes {
        name
      }
    }
  }
`;

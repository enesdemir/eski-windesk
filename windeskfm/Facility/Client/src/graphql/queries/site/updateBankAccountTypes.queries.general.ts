import gql from "graphql-tag";
export const UPDATE_BANK_ACCOUNT_TYPES = gql`
  mutation UpdateBankAccountTypes($where: BankAccountTypeWhere, $update: BankAccountTypeUpdateInput)
  @api(name: generalSite) {
    updateBankAccountTypes(where: $where, update: $update) {
      bankAccountTypes {
        name
        uid
      }
    }
  }
`;

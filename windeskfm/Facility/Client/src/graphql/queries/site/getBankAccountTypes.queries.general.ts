import gql from "graphql-tag";
export const GET_BANK_ACCOUNT_TYPES = gql`
  query GetBankAccountTypes($where: BankAccountTypeWhere, $options: BankAccountTypeOptions) @api(name: generalSite) {
    bankAccountTypes(where: $where, options: $options) {
      name
      uid
      description
    }
    bankAccountTypesConnection {
      totalCount
    }
  }
`;

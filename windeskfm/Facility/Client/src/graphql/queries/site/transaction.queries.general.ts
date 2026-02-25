import gql from "graphql-tag";

export const GET_TRANSACTION = gql`
  query Transactions($where: TransactionWhere) @api(name: generalSite) @api(name: generalSite) {
    transactions(where: $where) {
      uid
      isDeleted
      advanceClosingDuration
      transferDate
      logoId
      sitePersonnelTransactionLimit
      siteBankNumber
      cashRegister
      paymentManagement
      dailyBankDebtData
      expenseApprovalProcess
      defaultSalaryBankAccount {
        uid
      }
      paymentBankAccount {
        uid
      }
    }
  }
`;

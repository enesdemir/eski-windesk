import gql from "graphql-tag";

export const UPDATE_TRANSACTION = gql`
  mutation UpdateTransactions($where: TransactionWhere, $update: TransactionUpdateInput) @api(name: generalSite) {
    updateTransactions(where: $where, update: $update) {
      transactions {
        isDeleted
        uid
        logoId
        transferDate
        advanceClosingDuration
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
  }
`;

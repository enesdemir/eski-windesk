import gql from "graphql-tag";

export const ADD_TRANSACTION = gql`
  mutation CreateTransactions($input: [TransactionCreateInput!]!) @api(name: generalSite) {
    createTransactions(input: $input) {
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

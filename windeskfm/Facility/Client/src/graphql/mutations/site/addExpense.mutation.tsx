import gql from "graphql-tag";

export const CREATE_EXPENSE = gql`
  mutation CreateExpense($input: CreateExpenseInput) @api(name: site) {
    createExpense(input: $input) {
      data {
        amount
        category
        dueDate
        totalCost
      }
      message
      statusCode
      success
    }
  }
`;

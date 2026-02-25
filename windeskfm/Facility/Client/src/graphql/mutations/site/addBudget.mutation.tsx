import gql from "graphql-tag";

export const CREATE_BUDGET = gql`
  mutation CreateBudget($input: CreateBudgetInput) @api(name: site) {
    createBudget(input: $input) {
      data {
        SiteUid
        name
        type
      }
    }
  }
`;

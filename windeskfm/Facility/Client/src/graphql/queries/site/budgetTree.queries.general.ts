import gql from "graphql-tag";
export const GET_BUDGET_TREE = gql`
  query BudgetTrees($where: BudgetTreeWhere, $options: BudgetTreeOptions) @api(name: generalSite) {
    budgetTrees(where: $where, options: $options) {
      name
      autoCode
      typeNo
      typeName
      uid
      BudgetMain {
        name
        autoCode
        category
        uid
        BudgetSub {
          uid
          autoCode
          formCode
          category
          name
        }
      }
    }
  }
`;

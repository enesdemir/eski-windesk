import gql from "graphql-tag";

export const GET_BUDGETS = gql`
  query Budgets(
    $where: SiteWhere
    $budgetsWhere2: BudgetWhere
    $options: BudgetOptions
    $budgetsAggregateWhere2: BudgetWhere
    $budgetsConnectionWhere2: BudgetWhere
  ) @api(name: generalSite) {
    budgets(where: $budgetsWhere2, options: $options) {
      name
      startDate
      endDate
      Document {
        name
        url
      }
      Site(where: $where) {
        uid
      }
      type
      accrualType
      buildingUid
      coalBurningEndDate
      coalBurningStartDate
      createdAt
      excludedResidentialGroups
      isDeleted
      uid
      totalBreakdownRepairCost
      revolvingBudget
      status
      AccrualDocument {
        fileName
        url
      }
    }
    budgetsAggregate(where: $budgetsAggregateWhere2) {
      count
    }
    budgetsConnection(where: $budgetsConnectionWhere2) {
      totalCount
    }
  }
`;

export const UPDATE_BUDGETS = gql`
  mutation UpdateBudgets($where: BudgetWhere, $update: BudgetUpdateInput) @api(name: generalSite) {
    updateBudgets(where: $where, update: $update) {
      budgets {
        uid
        isDeleted
        createdAt
        updatedAt
        trId
        realm
        type
        name
        startDate
        endDate
        Document {
          name
          url
        }
        buildingUid
        accrualType
        coalBurningStartDate
        coalBurningEndDate
        excludedResidentialGroups
        revolvingBudget
        totalBreakdownRepairCost
        status
      }
    }
  }
`;

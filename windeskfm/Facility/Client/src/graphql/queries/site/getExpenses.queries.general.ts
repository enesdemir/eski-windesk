import gql from "graphql-tag";

export const GET_EXPENSES = gql`
  query Expenses($where: ExpenseWhere, $expensesConnectionWhere2: ExpenseWhere, $options: ExpenseOptions)
  @api(name: generalSite) {
    expenses(where: $where, options: $options) {
      amount
      totalCost
      budgetSubUid
      Budget {
        uid
        name
        endDate
        startDate
      }
      uid
      category
      createdAt
      mainCategory
      unitPrice
      priceIncreaseRate
      numberofBlocks
      numberofApartments
      numberOfCaretakerApartments
      monthsForFuelUsage
      dueDate
      estimatedFuelConsumption
      estimatedFuelCost
      estimatedWaterConsumptionLimit
      description
      dailyPowerConsumption
      pestControlAndLandscapingMaintenance
      scheduledDay
      totalLandscapeArea
      vacantCaretakerApartmentConsumptionPercentage
      vacantCaretakerApartments
      waterRequirementforLandscapeArea
      calculationRate
      costType
      commonAreaTotalPower
      amountIncludingVAT
      usageLimit
    }
    expensesConnection(where: $expensesConnectionWhere2) {
      totalCount
    }
  }
`;

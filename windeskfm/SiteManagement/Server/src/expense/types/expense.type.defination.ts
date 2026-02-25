import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Expense @node(labels: ["Expense"]) {
    ${commonProps}
    mainCategory: String
    category: String
    budgetSubUid: String
    totalCost: Float
    amount: Float
    unitPrice: Float
    dueDate: LocalDateTime
    priceIncreaseRate: Float

    commonAreaTotalPower: Float
    dailyPowerConsumption: Float
    description: String

    numberOfCaretakerApartments: Int

    vacantCaretakerApartments: Int
    vacantCaretakerApartmentConsumptionPercentage: Float
    monthsForFuelUsage: [String]

    estimatedFuelCost: Float
    scheduledDay: Int
    totalLandscapeArea: Float
    estimatedFuelConsumption: Float

    numberofApartments: Int
    pestControlAndLandscapingMaintenance: Float

    waterRequirementforLandscapeArea: Float
    calculationRate: Float

    numberofBlocks: Int
    estimatedWaterConsumptionLimit: Float

    costType: String
    amountIncludingVAT: Float
    usageLimit: Float

    Budget: [Budget!]! @relationship(type: "PARENT_OF", direction: OUT)
}

`;

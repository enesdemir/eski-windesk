import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Budget @node(labels: ["Budget"]) {
    ${commonProps}
    type: String
    name: String
    startDate: LocalDateTime
    endDate: LocalDateTime
    Document: [Document!]! @relationship(type: "PARENT_OF", direction: OUT)
    AccrualDocument: [Document!]! @relationship(type: "HAS", direction: OUT)
    buildingUid: String
    accrualType: String
    coalBurningStartDate: LocalDateTime
    coalBurningEndDate: LocalDateTime
    excludedResidentialGroups: [String]
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
    Expense: [Expense!]! @relationship(type: "PARENT_OF", direction: IN)
    revolvingBudget: Boolean
    totalBreakdownRepairCost: Float
    status: String
}


`;

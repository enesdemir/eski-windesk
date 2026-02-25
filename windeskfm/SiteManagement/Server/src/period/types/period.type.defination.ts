import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Period @node(labels: ["Period"]) {
    ${commonProps}
    name: String
    subNo: String
    periodType: String
    startDate: LocalDateTime
    endDate: LocalDateTime
    space: VirtualSpace! @relationship(type: "PARENT_OF", direction: IN)
    Person: [Person!]! @relationship(type: "PARENT_OF", direction: OUT)
    Debt: [Debt!]! @relationship(type: "PARENT_OF", direction: OUT)
}

`;

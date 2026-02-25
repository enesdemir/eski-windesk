import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Debt @node(labels: ["Debt"]) {
    ${commonProps}
    amount: Float
    dueDate: LocalDateTime
    term: String
    Space: [VirtualSpace!]! @relationship(type: "PARENT_OF", direction: IN)
    Period: [Period!]! @relationship(type: "PARENT_OF", direction: IN)
}

`;

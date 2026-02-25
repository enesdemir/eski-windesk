import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type BudgetTree @node(labels: ["BudgetTree"]) {
    ${commonProps}
    name:String
    autoCode:String
    typeNo: String
    typeName: String
    Site: Site @relationship(type: "PARENT_OF", direction: IN)
    BudgetMain: [BudgetMain!]! @relationship(type: "PARENT_OF", direction: OUT)
}
type BudgetMain @node(labels: ["BudgetMain"]) {
    ${commonProps}
    name:String
    autoCode:String
    category: String
    BudgetSub: [BudgetSub!]! @relationship(type: "PARENT_OF", direction: OUT)
    BudgetTree: [BudgetTree!]! @relationship(type: "PARENT_OF", direction: IN)
}
type BudgetSub @node(labels: ["BudgetSub"]) {
    ${commonProps}
    name:String
    autoCode:String
    formCode: String
    category: String
    BudgetMain: [BudgetMain!]! @relationship(type: "PARENT_OF", direction: IN)

   }

`;

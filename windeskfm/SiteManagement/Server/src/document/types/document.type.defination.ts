import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Document @node(labels: ["Document"]) {
    ${commonProps}
    name: String
    description: String
    type: String
    url: String
    fileName: String
    uploadedBy: String
    Site: Site @relationship(type: "PARENT_OF", direction: IN)
    Budget: [Budget!]! @relationship(type: "PARENT_OF", direction: IN)
    AccrualBudget: [Budget!]! @relationship(type: "HAS", direction: IN)
    SiteSubscription: SiteSubscription @relationship(type: "PARENT_OF", direction: IN)
    Announcement: [Announcement!]! @relationship(type: "PARENT_OF", direction: IN)
    Company: [Company!]! @relationship(type: "PARENT_OF", direction: IN)

}

`;

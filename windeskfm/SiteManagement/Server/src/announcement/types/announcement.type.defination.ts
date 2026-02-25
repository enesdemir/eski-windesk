import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Announcement @node(labels: ["Announcement"]) {
    ${commonProps}
    type: String
    title: String
    content: String
    link: String
    Document: [Document!]! @relationship(type: "PARENT_OF", direction: OUT)
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: OUT)
}

`;

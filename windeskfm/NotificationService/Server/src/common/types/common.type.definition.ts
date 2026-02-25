import commonPropsDefinition, { VirtualNodeProps } from './common.props.definition';
export default `#graphql
    interface ParentOfProperties @relationshipProperties {
        isDeleted: Boolean  isCanceled: Boolean
        id:Int
    }
    type VirtualUserMain {
        ${commonPropsDefinition}
        User: [VirtualUser!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    }

    type VirtualUser @node(labels: ["Virtual","User"]) {
        ${commonPropsDefinition}
        ${VirtualNodeProps}
        Device: [Device!]! @relationship(type: "DEVICE_OF", direction: OUT, properties: "ParentOfProperties")
    }
`;
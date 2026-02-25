
export const MobileNotificationTemplateModuleSchema = `#graphql


type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean
  id:Int
}

type MobileNotificationTemplate {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    createdAt: DateTime
    externalNode: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    templateKeys:[String]
    name: String
    title: String
    description: String
    updatedAt: DateTime
    mobileNotificationTemplateMain: [MobileNotificationTemplateMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type MobileNotificationTemplateMain @node(labels:["MobileNotificationTemplates"]) {
    id: Int @unique
    canDelete: Boolean
    canDisplay: Boolean
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    labels: [String!]
    name: String
    realm: String
    tag:[String!]
    updatedAt: DateTime
    parentOfMobileNotificationTemplate:[MobileNotificationTemplate!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

`;


export default MobileNotificationTemplateModuleSchema;
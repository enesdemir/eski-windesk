
export const EmailTemplateModuleSchema = `#graphql


type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean
  id:Int
}

type HasVirtualRelationProperties @relationshipProperties {
  isDeleted: Boolean!
  id:Int
}

type Virtual @node(labels: ["Virtual"]) {
    id: Int @unique
    canDelete: Boolean
    createdAt: DateTime
    isDeleted: Boolean
    key: String
    name: String
    referenceId: String
    referenceLabel: [String]
    trId: String
    updatedAt: DateTime
    url: String
    urlType: String
    virtualPropertyFieldForTargetDatabase: String
    usingByHasVirtual:[EmailTemplate!]! @relationship(type: "USING_BY", direction: IN, properties: "HasVirtualRelationProperties")
}


type EmailTemplate {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    createdAt: DateTime
    description: String
    externalNode: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    templateKeys:[String]
    name: String
    templateJson: String!
    updatedAt: DateTime
    emailTemplateMain: [EmailTemplateMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    emailTemplateUsingBy: [Virtual!]! @relationship(type: "USING_BY", direction: OUT, properties: "HasVirtualRelationProperties")
}

type EmailTemplateMain @node(labels:["EmailTemplates"]) {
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
    parentOfEmailTemplate:[EmailTemplate!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

`;


export default EmailTemplateModuleSchema;
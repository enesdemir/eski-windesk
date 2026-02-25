import { Neo4jLabelEnum } from "src/common/const/neo4j.label.enum";

export const ResourceModuleSchema = `#graphql

interface ParentOfProperties @relationshipProperties {
  isDeleted: Boolean
  id:Int
}

interface HasVirtualRelationProperties @relationshipProperties {
  isDeleted: Boolean!
  id:Int
}

interface StoredInProperties @relationshipProperties {
  isDeleted: Boolean!
  id:Int
  reserved: Float
  amount: Float!
}


# type ResourceTypeTr @node(labels: ["ResourceType_tr"]) {
#     id: Int @unique
#     labels: [String!]!
#     canCopied: Boolean
#     canDelete: Boolean
#     isActive: Boolean
#     isDeleted: Boolean
#     isRoot: Boolean
#     key: String
#     language: String
#     name: String
#     childs:  [ResourceType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
#    }

# type ResourceTypeEn @node(labels: ["ResourceType_en"]) {
#     id: Int @unique
#     labels: [String!]!
#     canCopied: Boolean
#     canDelete: Boolean
#     isActive: Boolean
#     isDeleted: Boolean
#     isRoot: Boolean
#     key: String
#     language: String
#     name: String
#     childs:  [ResourceType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# }

type WareHouseVirtual @node(labels: ["Virtual","WareHouse"]) {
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
    storedInResourceHasVirtual:[${Neo4jLabelEnum.RESOURCE}!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
}

type ${Neo4jLabelEnum.RESOURCE}  {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    count: Float!
    createdAt: DateTime
    description: String
    externalNode: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    name: String
    partNumber: String
    setNumber: String
    tag: [String]
    tagNumber: String
    updatedAt: DateTime
    #resourceTypeMain:[Type!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    resourceClassification:[ResourceType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    resourceHasVirtual:[WareHouseVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
    storedInResourceHasVirtual:[WareHouseVirtual!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
}

type ${Neo4jLabelEnum.RESOURCE_TYPE} {
    id: Int @unique
    labels: [String!]!
    code: String
    canDisplay: Boolean
    canDelete: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    language: String
    name: String
    # parentOfEn:  [ResourceTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    # parentOfTr:  [ResourceTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
       # classifiedBySpare:  [Spare!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
}
`


export default ResourceModuleSchema
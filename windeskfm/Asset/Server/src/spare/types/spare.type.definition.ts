import { Neo4jLabelEnum } from "src/common/const/neo4j.label.enum";

export const SpareModuleSchema = `#graphql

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


type SpareTypeTr @node(labels: ["SpareType_tr"]) {
    id: Int @unique
    labels: [String!]!
    canCopied: Boolean
    canDelete: Boolean
    isActive: Boolean
    isDeleted: Boolean
    isRoot: Boolean
    key: String
    language: String
    name: String
    childs:  [${Neo4jLabelEnum.SPARE_TYPE}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
   }

type SpareTypeEn @node(labels: ["SpareType_en"]) {
    id: Int @unique
    labels: [String!]!
    canCopied: Boolean
    canDelete: Boolean
    isActive: Boolean
    isDeleted: Boolean
    isRoot: Boolean
    key: String
    language: String
    name: String
    childs:  [${Neo4jLabelEnum.SPARE_TYPE}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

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
    storedInSpareHasVirtual:[${Neo4jLabelEnum.SPARE}!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
}


type ${Neo4jLabelEnum.SPARE}  {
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
    spareTypeMain:[Type!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    spareClassification:[SpareType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    spareHasVirtual:[WareHouseVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
    storedInSpareHasVirtual:[WareHouseVirtual!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
}

type ${Neo4jLabelEnum.SPARE_TYPE} {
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
    parentOfEn:  [SpareTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr:  [SpareTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    # classifiedBySpare:  [Spare!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
}
`


export default SpareModuleSchema 
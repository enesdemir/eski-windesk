import { Neo4jLabelEnum } from '../../common/const/neo4j.label.enum';

export const FormModuleSchema = `#graphql
scalar JSON
interface ParentOfProperties @relationshipProperties {
   isDeleted: Boolean  
   isCanceled: Boolean
   id:Int
   
 }

type ${Neo4jLabelEnum.FORM_MAIN}  {
    canDelete: Boolean!
    id: Int @unique
    isActive: Boolean!
    isCanceled: Boolean!
    isDeleted: Boolean!
    key: String!
    labels: [String!]
    name: String!
    realm: String!

    formTypeMain: [FormTypeMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM_TYPE_MAIN}  {
    canDelete: Boolean!
    id: Int @unique
    isActive: Boolean!
    isCanceled: Boolean!
    isDeleted: Boolean!
    key: String!
    labels: [String!]
    name: String!
    realm: String!
    formTypes: [FormType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    formMain: FormMain @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM_TYPE} {

    canDelete: Boolean!
    id: Int @unique
    isActive: Boolean!
    isDeleted: Boolean!
    key: String!
    labels: [String!]
    name: String!
    
    elements: String
    # isCanceled: Boolean! //NOTE EKLE
    formTypeMain: FormTypeMain @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    forms: [Form!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM} {
    id: Int @unique
    labels: [String!]
    name: String!
    description: String
    canDelete: Boolean!
    canDisplay: Boolean!
    isDeleted: Boolean!
    isCanceled: Boolean!
    isActive: Boolean!
    key: String!
    formType: FormType @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    formRevisions: [FormRevision!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM_REVISION} {
    id: Int @unique
    labels: [String!]
    name: String!
    description: String
    canDelete: Boolean!
    canDisplay: Boolean!
    isDeleted: Boolean!
    isCanceled: Boolean!
    isActive: Boolean!
    key: String!
    form: Form @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    formJson: String!
    revisionNumber: Int!
    formResponses: [FormResponse!]! @relationship(type: "CREATED_FROM", direction: IN, properties: "ParentOfProperties")

    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM_RESPONSE_MAIN}  {
    canDelete: Boolean!
    id: Int @unique
    isActive: Boolean!
    isCanceled: Boolean!
    isDeleted: Boolean!
    key: String!
    labels: [String!]
    name: String!
    realm: String!
    formMain: FormMain @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    formResponses: [FormResponse!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}

type ${Neo4jLabelEnum.FORM_RESPONSE} {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean!
    canDisplay: Boolean!
    isDeleted: Boolean!
    isCanceled: Boolean!
    isActive: Boolean!
    key: String!
    formResponseMain: FormResponseMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    formRevision: FormRevision! @relationship(type: "CREATED_FROM", direction: IN, properties: "ParentOfProperties")
    responseJson: String!
    isDraft: Boolean!
    
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
}


`;

export default FormModuleSchema;

export const DesigoModuleSchema = `#graphql
type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type DesigoMain {
  uid: ID @id

  canCopied:	Boolean
  canDelete:	Boolean
  isActive:	Boolean
  isDeleted:	Boolean
  isRoot:	Boolean
  name:	String
  realm:	String

  Desigo: [Desigo!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type Desigo{
  uid: ID @id

  canDelete:	Boolean
  isActive:	Boolean
  isDeleted:	Boolean
  name:	String
  endpoint:	String
  payload:	String
  trId:	String
  DesigoMain: DesigoMain! @relationship(type: "PARENT_OF", direction: IN)
  key: String
  referenceId: String
  createdAt:DateTime
  updatedAt:DateTime
  canDisplay: Boolean
  externalNode: Boolean
  className: String
  jointSpaceCode: String
  jointSpaceChildrenCodes: [String]
  partitionCode: String
  partitionChildrenCodes: [String]

}

`;

export default DesigoModuleSchema;

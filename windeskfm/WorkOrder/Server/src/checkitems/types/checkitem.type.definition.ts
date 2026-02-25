import OrganizationModuleSchema from 'src/organization/types/organization.type.definition';

export default `#graphql
scalar JSON
interface IncludesProperties @relationshipProperties {
	createdAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	updatedAt: LocalDateTime
	isRequired: Boolean
}
type CheckItem @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean!
	canDisplay: Boolean!
	checkItemsParentOf: [CheckItemsMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	includesOfCheckList: [CheckList!]! @relationship(type: "INCLUDES", direction: IN, properties: "IncludesProperties")
	className: String!
	createdAt: LocalDateTime!
	description: String!
	documentRequired: Boolean
	isRequired:Boolean
	inputType: String
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean
	key: String!
	name: String!
	photoRequired: Boolean
	tag: [String]!
	updatedAt: LocalDateTime
	CheckItemValue: [CheckItemValue!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	sortUUID: String
}

# type CheckItemsMain @mutation(operations: []) {
# 	id: Int
# 	labels: [String]
# 	isDeleted: Boolean  isCanceled: Boolean
# 	name: String!
# 	CheckItems: [CheckItem!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }	

type CheckItemValue @mutation(operations: []) {
	key: String
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	description: String
	isActive: Boolean
	canDisplay: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	canDelete: Boolean
	inputValue: JSON
	inputValueParsed: JSON @customResolver(requires: "inputValue")	
	id: Int @unique
	labels: [String]
	name: String
	tag: [String]
	CheckListValue: [CheckListValue!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	CheckItem: [CheckItem!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	Image: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
	Document: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
} 
${OrganizationModuleSchema}
`;

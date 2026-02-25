import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const ClassificationModuleSchema = `#graphql

type Classification {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	createdBy: String
	description: String
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	parentOfFacilityDocTypesEns: [FacilityDocTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityDocTypesTrs: [FacilityDocTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityFloorTypesEns: [FacilityFloorTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityFloorTypesTrs: [FacilityFloorTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityStatusEns: [FacilityStatus_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityStatusTrs: [FacilityStatus_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityZoneTypesEns: [FacilityZoneTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityZoneTypesTrs: [FacilityZoneTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	tag: [String]
	updatedAt: DateTime
}



type FacilityDocTypesNode  @node(labels: ["FacilityDocTypes"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	facilityDocTypesEnsParentOf: [FacilityDocTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	facilityDocTypesTrsParentOf: [FacilityDocTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
}

type FacilityDocTypes_en {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityDocTypes: [FacilityDocTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type FacilityDocTypes_tr {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityDocTypes: [FacilityDocTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}
`
export default ClassificationModuleSchema;

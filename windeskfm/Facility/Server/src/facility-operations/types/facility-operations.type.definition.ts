import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const FacilityOperationsModuleSchema = `#graphql

# scalar JSON

interface ParentOfFacilityOperations @relationshipProperties {
	isDeleted: Boolean!
}

interface ChangedComponents @relationshipProperties {
	newSpaceCode: String!
	isDeleted: Boolean!
}

type ComponentVirtual @node(labels: ["Virtual","Component"]) {
    id: Int @unique
    isDeleted: Boolean
	tagNumber: String
	key: String
	isDesigoComponent: Boolean!
}

type ${Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN}  @node(labels: ["FacilityOperations"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	createdBy: String!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeType: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
	parentOfFacilityOperations: [FacilityOperation!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfFacilityOperations")
}

type ${Neo4jLabelEnum.FACILITY_OPERATION} @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	createdBy: String
	description: String
	formTypeId: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String
	tag: [String]!
	updatedAt: DateTime
	operation_type: String!
	isDone: Boolean!
	facilityOperationsMain: ${Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN}! @relationship(type: "PARENT_OF", direction: IN)
	alarmSuppression: AlarmSuppression! @relationship(type: "ALARM_SUPPRESSION", direction: OUT)
}

type AlarmSuppression @node(labels: ["AlarmSuppression"]) {
	id: String!
	kind: String!
	cmd: Boolean!
}

type ${Neo4jLabelEnum.DIVIDE_OPERATION} @node(labels: ["FacilityOperation","DivideOperation"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	createdBy: String
	description: String
	formTypeId: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String
	tag: [String]!
	updatedAt: DateTime
	operation_type: String!
	isDone: Boolean!
	isComponentsChanged: Boolean!
	divided_space_code: String!
	new_space_codes: [String!]!
	facilityOperationsMain: ${Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN}! @relationship(type: "PARENT_OF", direction: IN)
	changedComponents: [ComponentVirtual!]! @relationship(type: "CHANGED_COMPONENT", direction: OUT, properties: "ChangedComponents")
}

 `;

export default FacilityOperationsModuleSchema;

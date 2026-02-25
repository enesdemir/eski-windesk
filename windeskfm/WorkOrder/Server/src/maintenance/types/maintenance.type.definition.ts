import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';

const MaintenanceModuleSchema = `#graphql


type ${Neo4jLabelEnum.MAINTENANCE_MAIN} { 
	id: Int
	labels: [String]
	scopeType: String
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	woCategory: String
	owner: String
	trId: String!
	updatedAt: LocalDateTime
	#updatedAt: LocalDateTime
	startDate: LocalDateTime
	endDate: LocalDateTime
	Components: [ComponentsMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties") 
    FacilityStructures: [FacilityStructuresMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties")
    Systems: [SystemsMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties")
	tags: [String]
	prioritiy: [Priority!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
	MaintenanceType: [MaintenanceType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
	WorkSpaceMaintenanceMains: [WorkSpaceMaintenanceMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	Status: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
	Tasks: [${Neo4jLabelEnum.MAINTENANCE}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	responsibleUser: [UserVirtualWorkSpace!]! @relationship(type: "RESPONSIBLE_USER", direction: OUT, properties: "CreatedByProperties")
	responsibleUserVirtual: [UserVirtualWorkSpace!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "CreatedByProperties")
}
type MaintenancePrioritiy @mutation(operations: []) {
    id: Int
    labels: [String!]!
    isDeleted: Boolean  isCanceled: Boolean
    code: String
    realm: String
    name: String
    language: String
}

type MaintenanceType @mutation(operations: []){
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	language: String
	owner: String
	key: String
	name: String
	code: String
	trId: String
	updatedAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
}

type ${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN} @mutation(operations: []) {
	id: Int
	labels: [String]
	name: String
	realm: String
	parentOfStatuses: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	Statuses: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	language: String
	name: String
	code: String
	MaintenancePlan: [${Neo4jLabelEnum.MAINTENANCE_MAIN}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}

type WorkSpaceMaintenanceMain @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	maintenancePeriodUnit: String
	maintenancePeriodValue: Float
	name: String
	owner: String
	totalEstimatedTimeUnit: String
	totalEstimatedTimeValue: Float
	trId: String
	workFlows: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workSpaces: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	updatedAt: LocalDateTime
	previewScheduler: [Schedule!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	maintenanceMains: [MaintenanceMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "ParentOfProperties")
	TaskScheduler: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: OUT, properties: "ParentOfProperties")
	responsibleUser: [UserVirtualWorkSpace!]! @relationship(type: "RESPONSIBLE_USER", direction: OUT, properties: "CreatedByProperties")
    responsibleUserVirtual: [UserVirtualWorkSpace!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "CreatedByProperties")
}



type Maintenance  @node(labels: ["Maintenance","Task"]) @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	owner: String
	trId: String
	updatedAt: LocalDateTime
	ScheduledBy: [Schedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	SubSchedule: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	MaintenancePlan: [${Neo4jLabelEnum.MAINTENANCE_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	WorkSpaceMaintenanceMain: [${Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    taskNo: Float
    taskCode: String

} 
`;

export default MaintenanceModuleSchema;

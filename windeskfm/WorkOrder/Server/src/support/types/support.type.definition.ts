import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
const SupportModuleSchema = `#graphql
interface CreatedByProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean  isCanceled: Boolean!
}

interface HasSupportPlanProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean  isCanceled: Boolean!
}

type Support  @node(labels: ["Support","Task"]) @mutation(operations: []) {
	id: Int
	name: String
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
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
	requestedbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "ParentOfProperties")
	currentStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
	defaultStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
	wocategoryWoCategories: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
	preveiw: [${Neo4jLabelEnum.SUPPORT_PREVIEW}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	ScheduledBy: [Schedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	SubSchedule: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	TaskScheduler: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: OUT, properties: "IsScheduledWithProperties")
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: OUT, properties: "ParentOfProperties")
	WorkSpaceSupportMain: [${Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	taskNo: Float
    taskCode: String
} 

type ${Neo4jLabelEnum.SUPPORT_MAIN} {
    id: Int
    labels: [String]
    canDelete: Boolean
    scopeType: String
    canDisplay: Boolean
    createdAt: LocalDateTime
    description: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    key: String
    name: String
    owner: String
    trId: String!
    startDate: LocalDateTime
    endDate: LocalDateTime
    tags: [String]
	woCategory: String
    updatedAt: LocalDateTime
    WorkSpaceSupportMains: [WorkSpaceSupportMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    Components: [ComponentsMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties") 
    FacilityStructures: [FacilityStructuresMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties")
    Systems: [SystemsMain!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "ParentOfProperties")
    SupportType: [SupportType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    # prioritiy: [SupportPriority!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    prioritiy: [Priority!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
    Status: [${Neo4jLabelEnum.SUPPORT_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
    Tasks: [${Neo4jLabelEnum.SUPPORT}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	responsibleUser: [UserVirtualWorkSpace!]! @relationship(type: "RESPONSIBLE_USER", direction: OUT, properties: "CreatedByProperties")
    responsibleUserVirtual: [UserVirtualWorkSpace!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "CreatedByProperties")
}

type WorkSpaceSupportMain @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String
	trId: String
	updatedAt: LocalDateTime
	workFlows: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workSpaces: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	preveiws: [${Neo4jLabelEnum.SUPPORT_PREVIEW}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	previewScheduler: [Schedule!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	supportMains: [SupportMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	documents:[Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
	images:[Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
	TaskScheduler: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: OUT, properties: "IsScheduledWithProperties")
	responsibleUser: [UserVirtualWorkSpace!]! @relationship(type: "RESPONSIBLE_USER", direction: OUT, properties: "CreatedByProperties")
	responsibleUserVirtual: [UserVirtualWorkSpace!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "CreatedByProperties")
}

type SupportType @mutation(operations: []){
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
	#updatedAt: String
	updatedAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
}
type SupportPriority @mutation(operations: []) {
	id: Int
	labels: [String!]!
	isDeleted: Boolean  isCanceled: Boolean
	realm: String
	name: String
	language: String
	supportPlan: [SupportMain!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.SUPPORT_MAIN_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	name: String
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}

type SupportFacilityStructures @mutation(operations: []) {
	FacilityStructures: [FacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
}

type MaintenanceComponents @mutation(operations: []) {
	hasVirtualRelationComponents: [Component!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
}

interface HasSupportPlanProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

interface SupportsProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}


type SupportMainNode  @node(labels : ["${Neo4jLabelEnum.SUPPORT_MAINS}"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	isDeleted: Boolean  isCanceled: Boolean
	realm: String
	SupportMain: [SupportMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SystemsMain  @node(labels:["Systems"])  @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String
	trId: String!
	updatedAt: LocalDateTime
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "SUPPORTS", direction: IN, properties: "ParentOfProperties")
	willBeAppliedToSystem: [System!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.SUPPORT_MAIN_STATUS_MAIN} @mutation(operations: []) {
	id: Int
	realm: String
	labels: [String]
	name: String
	parentOfStatuses: [${Neo4jLabelEnum.SUPPORT_MAIN_STATUS_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	Statuses: [${Neo4jLabelEnum.SUPPORT_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
}

type SupportPreview @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	taskStartDate: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String!
	trId: String!
	updatedAt: LocalDateTime!
	WorkSpaceSupportMain: [WorkSpaceSupportMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	TaskScheduler: [Schedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: OUT, properties: "ParentOfProperties")
} 

type ${Neo4jLabelEnum.SUPPORT_MAIN_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	language: String
	name: String
	code: String
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}

type ComponentsMain @node(labels: ["Components"]) @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String
	trId: String	
	updatedAt: LocalDateTime
	willBeAppliedToComponents: [Component!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: OUT, properties: "ParentOfProperties")
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "SUPPORTS", direction: IN, properties: "ParentOfProperties")
}

type FacilityStructuresMain @node(labels: ["FacilityStructures"]) @mutation(operations: []){
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String
	trId: String
	updatedAt: LocalDateTime
	SupportPlan: [${Neo4jLabelEnum.SUPPORT_MAIN}!]! @relationship(type: "SUPPORTS", direction: IN, properties: "ParentOfProperties")
	willBeAppliedToFacilityStructures: [FacilityStructure!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: OUT, properties: "ParentOfProperties")
}


type SupportWoCategory @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	# faultsWocategory: [Task!]! @relationship(type: "WOCATEGORY", direction: IN, properties: "WoCategoryProperties")
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String!
	trId: String!
	updatedAt: LocalDateTime!

	parentOfEn: [SupportWoCategoryEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SupportWoCategoryTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type SupportWoCategoryEn @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [SupportWoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}
type SupportWoCategoryTr @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [SupportWoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}


type MaintenancePrioritiy @mutation(operations: []) {
    id: Int
    labels: [String!]!
    isDeleted: Boolean  isCanceled: Boolean
    realm: String
    name: String
    language: String
    MaintenancePlan: [MaintenanceMain!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
    SupportPlan: [SupportMain!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
}
`;

export default SupportModuleSchema;

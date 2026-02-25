import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import OrganizationModuleSchema from 'src/organization/types/organization.type.definition';

export default `#graphql
scalar JSON
interface schedulerChecklistParentOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}

interface UsedSpareOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
  amount: Float
  hasApproved: Boolean
}

interface UsedReourcesOfProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
	amount: Float
	hasApproved: Boolean
  }

  interface OriginatedByProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean  isCanceled: Boolean
}
interface ParentOfProperties @relationshipProperties {
   isDeleted: Boolean  isCanceled: Boolean
   id:Int
   
 }
 interface EffortOfProperties @relationshipProperties {
   isDeleted: Boolean  isCanceled: Boolean
   id:Int
   taskId: Int
 }
interface checklistCheckItemsIncludesProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int

}

interface checklistRegulationParentOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int

}

interface AttacheddocumentsProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

type ${Neo4jLabelEnum.CHECKLIST} @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean
	canDisplay: Boolean
	className: String
	createdAt: LocalDateTime
	checkItemOrder: [String]
	description: String
	isActive: Boolean
	versionNo:String
	validityStatus:LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	estimatedTime: String
	timeType: String
	key: String
	name: String!
	tag: [String]!
	updatedAt: LocalDateTime
	CheckListValues: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "FILLED_WITH", direction: OUT, properties: "ParentOfProperties")
	checkListType: [${Neo4jLabelEnum.CHECKLIST_TYPE}!]! @relationship(type: "CLASSIFICATION_OF", direction: OUT, properties: "ParentOfProperties")
	scheduler: [${Neo4jLabelEnum.SCHEDULE}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "schedulerChecklistParentOfProperties")
	includesOfCheckItems: [CheckItem!]! @relationship(type: "INCLUDES", direction: OUT, properties: "checklistCheckItemsIncludesProperties")
	hasRegulations: [Regulation!]! @relationship(type: "HAS", direction: OUT, properties: "checklistRegulationParentOfProperties")
	CheckListMain: [${Neo4jLabelEnum.CHECKLISTS}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

}


type  ${Neo4jLabelEnum.CHECKLIST_TYPE} @mutation(operations: []) {
	canDelete: Boolean
	canDisplay: Boolean
	code: String
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	language: String
	name: String
	owner: String
	trId: String
	updatedAt: LocalDateTime
	realm:String
}


type ${Neo4jLabelEnum.REGULATION}  @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean
	canDisplay: Boolean
	checkListsHas: [${Neo4jLabelEnum.CHECKLIST}!]! @relationship(type: "HAS", direction: IN, properties: "ParentOfProperties")
	CheckListValue: [${Neo4jLabelEnum.CHECK_ITEM_VALUES}!]! @relationship(type: "ACCEPTED_IN", direction: OUT, properties: "ParentOfProperties")
	className: String
	createdAt: LocalDateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	tag: [String]
	updatedAt: LocalDateTime
}


type ChecklistValueScope @node(labels: ["$context.scopeLabel","${Neo4jLabelEnum.VIRTUAL}"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	isDeleted: Boolean  isCanceled: Boolean
	name: String!
	MaintenanceTask: [${Neo4jLabelEnum.MAINTENANCE}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: IN, properties: "ParentOfProperties")
	SupportTask: [${Neo4jLabelEnum.SUPPORT}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: IN, properties: "ParentOfProperties")
	ScopeItem: [ChecklistValueScope!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: IN, properties: "ParentOfProperties")
}
# type User @node(labels: ["User","Virtual","WorkSpace"]) @mutation(operations: []) {
# 	canDelete: Boolean!
# 	createdAt: LocalDateTime!
# 	effortsEffortOf: [Effort!]! @relationship(type: "EFFORT_OF", direction: IN, properties: "ParentOfProperties")
# 	isDeleted: Boolean  isCanceled: Boolean
# 	key: String!
# 	name: String!
# 	referenceId: String!
# 	referenceLabel: [String]!
# 	updatedAt: LocalDateTime!
# 	url: String!
# 	urlType: String!
# }

type Technician @node(labels: ["User","Virtual"]) @mutation(operations: []) {
	id: Int
	referenceId: String! @unique
	referenceLabel: [String]!
	url: String!
	urlType: String!
	userOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
}

type Effort @mutation(operations: []) {
	id: Int
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	description: String
	effortDuration: String
	effortOfUsers: [UserVirtualWorkSpace!]! @relationship(type: "EFFORT_OF", direction: OUT, properties: "EffortOfProperties")
	effortType: String
	endDate: LocalDateTime
	ScopeMaintenanceEffort: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "EFFORT", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	owner: String
	startDate: LocalDateTime
	trId: String
	updatedAt: LocalDateTime
	deletedBy: [UserVirtualWorkSpace!]! @relationship(type: "DELETED_BY", direction: OUT, properties: "DeletedByProperties")
}



# fix codegen ... concat has issue
type ${Neo4jLabelEnum.COMPONENT} @mutation(operations: []) {
	id: Int @unique
	referenceId: Int @unique
	canDelete: Boolean
	createdAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	referenceLabel: [String]
	updatedAt: LocalDateTime
	url: String
	urlType: String
}

type ${Neo4jLabelEnum.SYSTEM} @mutation(operations: []) {
	id: Int @unique
	referenceId: Int @unique
	canDelete: Boolean
	createdAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	referenceLabel: [String]
	updatedAt: LocalDateTime
	url: String
	urlType: String
}

type ${Neo4jLabelEnum.FACILITY_STRUCTURE} @mutation(operations: []) {
	id: Int @unique
	referenceId: Int @unique
	canDelete: Boolean
	createdAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	referenceLabel: [String]
	updatedAt: LocalDateTime
	url: String
	urlType: String
}
type ${Neo4jLabelEnum.CHECK_LIST_VALUES} @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	isDeleted: Boolean  isCanceled: Boolean
	createdAt: LocalDateTime
	name: String!
	key: String
	completionTime: LocalDateTime
	Effort: [Effort!]! @relationship(type: "EFFORT", direction: OUT, properties: "ParentOfProperties")
	CheckList: [${Neo4jLabelEnum.CHECKLIST}!]! @relationship(type: "FILLED_WITH", direction: IN, properties: "ParentOfProperties")
	MaintenanceTask: [${Neo4jLabelEnum.MAINTENANCE}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: IN, properties: "ParentOfProperties")
	SupportTask: [${Neo4jLabelEnum.SUPPORT}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: IN, properties: "ParentOfProperties")
	ScopeItem: [ChecklistValueScope!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	Status: [${Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
	Regulation: [${Neo4jLabelEnum.REGULATION}!]! @relationship(type: "ACCEPTED_IN", direction: IN, properties: "ParentOfProperties")
	Component: [${Neo4jLabelEnum.COMPONENT}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	System: [${Neo4jLabelEnum.SYSTEM}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	FacilityStructure: [${Neo4jLabelEnum.FACILITY_STRUCTURE}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	Technician: [Technician!]! @relationship(type: "FILLED_BY", direction: IN, properties: "ParentOfProperties")
	CheckItemValue: [CheckItemValue!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	Image: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
	Document: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
	UsedSpare: [Spare!]! @relationship(type: "USEDSPAREOF", direction: OUT, properties: "UsedSpareOfProperties")
	UsedResources: [Resource!]! @relationship(type: "USEDRESOURCESOF", direction: OUT, properties: "UsedReourcesOfProperties")
	RequestedMaterial: [MaterialRequestTask!]! @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties")
}
type Image @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdAtDate: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String
	trId: String!
	updatedAt: LocalDateTime!
	updatedAtDate: String!
	url: String!
	user: [UserVirtualWorkSpace!]! @relationship(type: "USER_BY", direction: OUT, properties: "ParentOfProperties")
}
type Document @mutation(operations: []) {
	description: String
	id: Int
	key: String
	name: String
	url: String
	canDelete: Boolean
	createdAt: LocalDateTime
	faultsAttacheddocuments: [FaultTask!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: IN, properties: "AttacheddocumentsProperties")
	isActive: Boolean
	isDeleted: Boolean  
	isCanceled: Boolean
	taskKey: String
	updatedAt: LocalDateTime
	labels: [String]
	tag: [String]
	canDisplay: Boolean
	createdAtDate: String
	owner: String
	trId: String
	updatedAtDate: String
	workspace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	user: [UserVirtualWorkSpace!]! @relationship(type: "USER_BY", direction: OUT, properties: "ParentOfProperties")
	deletedBy: [UserVirtualWorkSpace!]! @relationship(type: "DELETED_BY", direction: OUT, properties: "DeletedByProperties")
	state: [WorkSpaceWorkFlowState!]! @relationship(type: "RELATED_TO_STATE", direction: OUT, properties: "ParentOfProperties")
}

type CheckListValueStatusMain @mutation(operations: []) {
	id: Int
	labels: [String]
	language: String
	name: String
	code: String
	Statuses: [${Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	language: String
	name: String
	code: String
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}

#type Resource @node(labels: ["Resource","Virtual"]) @mutation(operations: []) {
#	canDelete: Boolean!
#	createdAt: LocalDateTime!
#	isDeleted: Boolean  isCanceled: Boolean!
#	key: String!
#	materialRequestsDeliveredResourcesOf: [MaterialRequestTask!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: IN, properties: "DeliveredResourcesOfProps")
#	materialRequestsHasVirtualRelation: [MaterialRequestTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
#	materialRequestsRequestedResourcesOf: [MaterialRequestTask!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: IN, properties: "RequestedResourcesOfProps")
#	name: String!
#	referenceId: String!
#	referenceLabel: [String]!
#	resourcesAdderUsersForRequest: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_REQUEST", direction: OUT, properties: "ResourcesAdderProperties")
#	resourcesAdderUsersForDeliver: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_DELIVER", direction: OUT, properties: "ResourcesAdderProperties")
#	resourcesAdderUsersForUse: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_USE", direction: OUT, properties: "ResourcesAdderProperties")

#	type: String!
#	updatedAt: LocalDateTime!
#	url: String!
#	urlType: String!
#}
interface DeliveredResourcesOfProps @relationshipProperties {
	hasApproved: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	wareHouseId: String!
}
interface RequestedResourcesOfProps @relationshipProperties {
	amount: Float!
	isDeleted: Boolean  isCanceled: Boolean!
}
interface ResourcesAdderProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int!
}
${OrganizationModuleSchema}
`;

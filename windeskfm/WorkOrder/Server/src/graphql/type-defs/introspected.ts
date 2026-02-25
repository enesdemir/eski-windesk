import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import checklistTypeDefinition from 'src/checkLists/types/checklist.type.definition';
import checkitemTypeDefinition from 'src/checkitems/types/checkitem.type.definition';

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import ClassificationModuleSchema from 'src/classification/types/classification.type.definition';
import OrganizationModuleSchema from 'src/organization/types/organization.type.definition';
import WorkSpaceModuleSchema from 'src/workspace/types/workSpace.type.definition';
import WorkFlowModuleSchema from 'src/workflow/types/workFlow.type.definition';
import TaskModuleSchema from 'src/task/types/task.type.definition';
import SupportModuleSchema from 'src/support/types/support.type.definition';
import SlaModuleSchema from 'src/sla/types/sla.type.definition';
import schedulerTypeDefinition from 'src/scheduler/types/scheduler.type.definition';
import SlaCalendarModuleSchema from 'src/slaCalendar/types/sla.calendar.type.definition';
import { TaskTypeModuleSchema } from 'src/task-type/types/task-type.type.definition';
import CommonModuleSchema from 'src/common/types/common.type.definition';
import { FormModuleSchema } from '@signumtte/backend-sdk';

import MaintenanceModuleSchema from 'src/maintenance/types/maintenance.type.definition';
import dmnModuleTypeSchema from 'src/dmn/types/dmn.type.definition';
import ResourcesModuleSchema from 'src/resources/types/resources.type.definition';
import {CallModuleSchema} from 'src/call/types/call.type.definition';




export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}


interface AssignedtoProperties @relationshipProperties {
	hasDone: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int!	
}

# REGISTER TYPES
${CallModuleSchema}
${TaskTypeModuleSchema}
${CommonModuleSchema}
${OrganizationModuleSchema}
${ClassificationModuleSchema}
${WorkSpaceModuleSchema}
${WorkFlowModuleSchema}
${TaskModuleSchema}	
${ResourcesModuleSchema}	

${checklistTypeDefinition}
${checkitemTypeDefinition}
${schedulerTypeDefinition}

${SupportModuleSchema}
${MaintenanceModuleSchema}
${SlaModuleSchema}
${SlaCalendarModuleSchema}

${FormModuleSchema}

${dmnModuleTypeSchema}



type AttachedDocuments @mutation(operations: []) {
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	foreignUrl: String!
	isActive: Boolean! 
	isDeleted: Boolean  isCanceled: Boolean!
	isFile: Boolean!
	key: String!
	language: String!
	multiLabel: Boolean!
	name: String!
	owner: String!
	trId: String!
	type: String!
	uniqueRel: Boolean!
	updatedAt: LocalDateTime!
	urlType: String!
	variableName: String!

}


type AttachedImages @mutation(operations: []) {
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	foreignUrl: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isFile: Boolean!
	key: String!
	language: String!
	multiLabel: Boolean!
	name: String!
	owner: String!
	trId: String!
	type: String!
	uniqueRel: Boolean!
	updatedAt: LocalDateTime!
	urlType: String!
	variableName: String!

}

interface AttacheddocumentsProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}


type Component @node(labels: ["Component","Virtual"]) @mutation(operations: []) {
	canDelete: Boolean
	createdAt: LocalDateTime
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedcomponents: [FaultTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: IN, properties: "RequestedComponentsProperties")
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	referenceId: Int
	referenceLabel: [String]
	type: String
	updatedAt: LocalDateTime
	url: String
	urlType: String
}

type Contact @node(labels: ["Contact","Virtual"]) @mutation(operations: []) {
	canDelete: Boolean!
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	referenceId: String!
	referenceLabel: [String]!
	type: String!
	updatedAt: LocalDateTime!
	url: String!
	urlType: String!
	workSpacesCreatedBy: [WorkSpace!]! @relationship(type: "CREATED_BY", direction: IN, properties: "CreatedByProperties")
	workSpacesHasVirtualRelation: [WorkSpace!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
}



# type CreatedbyProperties @relationshipProperties {
# 	isDeleted: Boolean  isCanceled: Boolean!
# }




type DecisionModelNotation @mutation(operations: []) {
	canDelete: Boolean!
	createdAt: LocalDateTime!
	dmnId: String!
	dmnValue: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	updatedAt: LocalDateTime!
}


interface DeliveredspareofProperties @relationshipProperties {
	hasApproved: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	wareHouseId: String!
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
	user: [UserVirtualWorkSpace!]! @relationship(type: "USER_BY", direction: OUT, properties: "ParentOfProperties")
	
}

type Effort @mutation(operations: []) {
	id:Int
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	description: String
	effortDuration: String
	effortOfUsers: [UserVirtualWorkSpace!]! @relationship(type: "EFFORT_OF", direction: OUT, properties: "EffortOfProperties")
	effortType: String
	endDate: LocalDateTime
	faultsEffort: [FaultTask!]! @relationship(type: "EFFORT", direction: IN, properties: "EffortProperties")
	ScopeMaintenanceEffort: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "EFFORT", direction: IN, properties: "EffortProperties")
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	owner: String
	startDate: LocalDateTime
	trId: String
	updatedAt: LocalDateTime
}

interface EffortOfProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int
}

interface EffortProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

type EffortType @mutation(operations: []) {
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
}

type EffortType_en @mutation(operations: []) {
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	isRoot: Boolean
	key: String
	language: String
	name: String
	realm: String
}

type EffortType_tr @mutation(operations: []) {
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	isRoot: Boolean
	key: String
	language: String
	name: String
	realm: String
}


# type CheckListType @mutation(operations: []) {
# 	canDelete: Boolean
# 	canDisplay: Boolean
# 	code: String
# 	createdAt: LocalDateTime
# 	isActive: Boolean
# 	isDeleted: Boolean  isCanceled: Boolean
# 	key: String
# 	language: String
# 	name: String
# 	owner: String
# 	trId: String
# 	updatedAt: LocalDateTime
# 	realm
# }

type CheckListType_en @mutation(operations: []) {
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	isRoot: Boolean
	key: String
	language: String
	name: String
	realm: String
}

type CheckListType_tr @mutation(operations: []) {
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	isRoot: Boolean
	key: String
	language: String
	name: String
	realm: String
}

type FacilityStructure @node(labels: ["Virtual","FacilityStructure"]) @mutation(operations: []) {
	canDelete: Boolean!
	class: String
	createdAt: LocalDateTime!
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedspaces: [FaultTask!]! @relationship(type: "REQUESTEDSPACES", direction: IN, properties: "RequestedSpacesProperties")
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	referenceLabel: [String]!

	# resourcesHasStructure: [Resources!]! @relationship(type: "HAS_STRUCTURE", direction: IN, properties: "HasStructureProperties")
	# resourcesHasVirtualRelation: [Resources!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")

	trId: String
	type: String!
	updatedAt: LocalDateTime!
	url: String!
	urlType: String!
	virtualPropertyField: String
}



type Feature @mutation(operations: []) {
	canDelete: Boolean!
	canDisplay: Boolean!
	featuresParentOf: [FeatureMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	name: String!
}



interface HasAssetProperties @relationshipProperties {
	createdAt: LocalDateTime!
	deletedAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean!
	trId: String!
}

interface HasMemberProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

interface HasStructureProperties @relationshipProperties {
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	trId: String!
}



type Infra @mutation(operations: []) {
	canDelete: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	name: String!
	realm: String!
}


# type IsDefaultOfProperties @relationshipProperties {
# 	isDeleted: Boolean  isCanceled: Boolean!
# }

type LastModifiedty @mutation(operations: []) {
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	multiLabel: Boolean!
	name: String!
	owner: String!
	trId: String!
	type: String!
	uniqueRel: Boolean!
	updatedAt: LocalDateTime!
	variableName: String!
}



interface OriginiatedbyProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}


interface IncludesProperties @relationshipProperties {
	createdAt: LocalDateTime
	isDeleted: Boolean  isCanceled: Boolean
	updatedAt: LocalDateTime
	isRequired: Boolean
}

interface RequestedspareofProperties @relationshipProperties {
	amount: Float!
	isDeleted: Boolean  isCanceled: Boolean!
}





# type Resources @mutation(operations: []) {
	
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	hasAssetTypes: [Type!]! @relationship(type: "HAS_ASSET", direction: OUT, properties: "HasAssetProperties")
# 	hasStructureFacilityStructures: [FacilityStructure!]! @relationship(type: "HAS_STRUCTURE", direction: OUT, properties: "HasStructureProperties")
# 	hasVirtualRelationFacilityStructures: [FacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationTypes: [Type!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean  isCanceled: Boolean!
# 	key: String!
# 	name: String!
    
# 	#support material requestteki id, referenceid  hatası için eklendi
# 	id: Int @unique
# 	labels: [String]
# 	referenceId: String @unique
# 	referenceLabel: [String]
# 	url: String
# 	urlType: String
# 	type: String
# 	createdAt: LocalDateTime
# 	updatedAt: LocalDateTime

# } 




type Spare @node(labels: ["Spare","Virtual"]) @mutation(operations: []) {
	canDelete: Boolean!
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	materialRequestsDeliveredspareof: [MaterialRequestTask!]! @relationship(type: "DELIVEREDSPAREOF", direction: IN, properties: "DeliveredspareofProperties")
	materialRequestsHasVirtualRelation: [MaterialRequestTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	materialRequestsRequestedspareof: [MaterialRequestTask!]! @relationship(type: "REQUESTEDSPAREOF", direction: IN, properties: "RequestedspareofProperties")
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	spareAdderUsersForRequest: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_REQUEST", direction: OUT, properties: "SpareAdderPropertiesForRequestDeliver")
	spareAdderUsersForDeliver: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_DELIVER", direction: OUT, properties: "SpareAdderPropertiesForRequestDeliver")
	spareAdderUsersForUse: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_USE", direction: OUT, properties: "SpareAdderPropertiesForUse")
	type: String!
	updatedAt: LocalDateTime!
	url: String!
	urlType: String!
}



interface SpareAdderPropertiesForUse @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int! amount: Float hasApproved: Boolean!
}
interface SpareAdderPropertiesForRequestDeliver @relationshipProperties {
	isDeleted: Boolean  
	isCanceled: Boolean!
	taskId: Int!
	wareHouseId: Int
	amount: Float
	hasApproved: Boolean
}


type Type @node(labels: ["Type","Virtual"]) @mutation(operations: []) {
	canDelete: Boolean!
	class: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	referenceId: Int!
	referenceLabel: [String]!


	# resourcesHasAsset: [Resources!]! @relationship(type: "HAS_ASSET", direction: IN, properties: "HasAssetProperties")
	# resourcesHasVirtualRelation: [Resources!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")

	
	trId: String!
	type: String!
	updatedAt: LocalDateTime!
	url: String!
	urlType: String!
	virtualPropertyField: String!
}

type AuthUser @plural(value: "AuthUser") @node(labels: ["User","Virtual"]) @authorization(filter: [
    { where: { node: { referenceId: "$jwt.sub" } } }
]) {
	id: Int
	labels: [String!]!
	canDelete: Boolean!
	createdAt: LocalDateTime!
	effortsEffortOf: [Effort!]! @relationship(type: "EFFORT_OF", direction: IN, properties: "EffortOfProperties")
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	
	sparesSpareAdderForRequest: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_REQUEST", direction: IN, properties: "SpareAdderPropertiesForRequestDeliver")
	sparesSpareAdderForDeliver: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_DELIVER", direction: IN, properties: "SpareAdderPropertiesForRequestDeliver")
	sparesSpareAdderForUse: [Spare!]! @relationship(type: "SPARE_ADDER_USE", direction: IN, properties: "SpareAdderPropertiesForUse")
	
	statesAssignedto: [WorkSpaceWorkFlowState!]! @relationship(type: "ASSIGNEDTO", direction: IN, properties: "AssignedtoProperties")
	updatedAt: LocalDateTime!
	url: String!
	urlType: String!
	userGroupsHasMember: [UserGroupVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesHasMember: [WorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesIsDefaultOf: [WorkSpace!]! @relationship(type: "IS_DEFAULT_OF", direction: IN, properties: "IsDefaultOfProperties")
}


type AttachedDocuments {
	id: Int
	labels: [String!]!
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	foreignUrl: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isFile: Boolean!
	key: String!
	language: String!
	multiLabel: Boolean!
	name: String!
	owner: String!
	trId: String!
	type: String!
	uniqueRel: Boolean!
	updatedAt: LocalDateTime!
	urlType: String!
	variableName: String!
}

type AttachedImages {
	id: Int
	labels: [String!]!
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	foreignUrl: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isFile: Boolean!
	key: String!
	language: String!
	multiLabel: Boolean!
	name: String!
	owner: String!
	taskTypesParentOf: [TaskType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	trId: String!
	type: String!
	uniqueRel: Boolean!
	updatedAt: LocalDateTime!
	urlType: String!
	variableName: String!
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

type MaintenanceComponents @mutation(operations: []) {
	FacilityStructures: [FacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
}

type MaintenanceComponents @mutation(operations: []) {
	hasVirtualRelationComponents: [Component!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
}

interface HasChecksProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

interface HasMaintenancePlanProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}

interface HasMemberProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}





interface MaintainsProperties @relationshipProperties {
	isDeleted: Boolean  isCanceled: Boolean!
}



# type Document @mutation(operations: []) {
# 	id: Int
# 	labels: [String!]!
# 	canDelete: Boolean
# 	canDisplay: Boolean
# 	createdAt: LocalDateTime
# 	createdAtDate: String
# 	isActive: Boolean
# 	isDeleted: Boolean  isCanceled: Boolean
# 	key: String
# 	name: String
# 	owner: String
# 	trId: String!
# 	updatedAt: LocalDateTime!
# 	updatedAtDate: String!
# 	url: String!
# }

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


# type MaintenanceMain @mutation(operations: []) {
# 	id: Int
# 	labels: [String!]!
# 	canDelete: Boolean
# 	scopeType: String
# 	canDisplay: Boolean
# 	createdAt: LocalDateTime
# 	description: String
# 	isActive: Boolean
# 	isDeleted: Boolean  isCanceled: Boolean
# 	key: String
# 	name: String
# 	owner: String
# 	woCategory: String
# 	trId: String!
# 	updatedAt: LocalDateTime!
# 	startDate: LocalDateTime
# 	endDate: LocalDateTime
# 	tags: [String]
# 	#updatedAt: LocalDateTime
# 	WorkSpaceMaintenanceMains: [WorkSpaceMaintenanceMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	Components: [Components!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "MaintainsProperties") 
# 	FacilityStructures: [FacilityStructures!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "MaintainsProperties")
# 	Systems: [Systems!]! @relationship(type: "MAINTAINS", direction: OUT, properties: "MaintainsProperties")
# 	MaintenanceType: [MaintenanceType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
# 	prioritiy: [Priority!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
# 	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
# 	Status: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
# 	Tasks: [Maintenance!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# }

type ${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN} @mutation(operations: []) {
	id: Int
	realm: String
	labels: [String]
	name: String
	parentOfStatuses: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	Statuses: [${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	name: String
	language: String
	code: String
	MaintenancePlan: [${Neo4jLabelEnum.MAINTENANCE_MAIN}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}

type FacilityStructures @mutation(operations: []){
	id: Int
	labels: [String]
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
	willBeAppliedToFacilityStructures: [FacilityStructure!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: OUT, properties: "ParentOfProperties")
	MaintenanceMain: [MaintenanceMain!]! @relationship(type: "MAINTAINS", direction: IN, properties: "MaintainsProperties")
	SupportMain: [SupportMain!]! @relationship(type: "SUPPORTS", direction: IN, properties: "MaintainsProperties")
}
type FacilityStructure @node(labels: ["FacilityStructure","Virtual"]) @mutation(operations: []){
	id: Int
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	facilityStructuresWillBeAppliedTo: [FacilityStructures!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: IN, properties: "ParentOfProperties")
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedspaces: [FaultTask!]! @relationship(type: "REQUESTEDSPACES", direction: IN, properties: "RequestedSpacesProperties")
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	referenceId: Int
	referenceLabel: [String]
	facilityStructureOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
	type: String
	updatedAt: LocalDateTime
	url: String
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	urlType: String
}

type Components @mutation(operations: []) {
	id: Int
	labels: [String]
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
	MaintenanceMain: [MaintenanceMain!]! @relationship(type: "MAINTAINS", direction: IN, properties: "MaintainsProperties")
	SupportMain: [SupportMain!]! @relationship(type: "SUPPORTS", direction: IN, properties: "MaintainsProperties")
}
type Component @node(labels: ["Component","Virtual"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean
	componentsWillBeAppliedTo: [Components!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: IN, properties: "ParentOfProperties")
	createdAt: LocalDateTime
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedcomponents: [FaultTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: IN, properties: "RequestedComponentsProperties")
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	componentOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")
	name: String 
	referenceId: Int
	referenceLabel: [String]
	type: String
	updatedAt: LocalDateTime
	url: String
	urlType: String
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type Systems @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String!
	trId: String!
	updatedAt: LocalDateTime!
	MaintenanceMain: [MaintenanceMain!]! @relationship(type: "MAINTAINS", direction: IN, properties: "MaintainsProperties")
	willBeAppliedToSystem: [System!]! @relationship(type: "WILL_BE_APPLIED_TO", direction: OUT, properties: "ParentOfProperties")
}

type System @node(labels: ["System","Virtual"]) @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	url: String
	urlType: String
	referenceId: Int
	referenceLabel: [String]
	isActive: Boolean
	SystemOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	name: String
	owner: String!
	trId: String!
	updatedAt: LocalDateTime!
	#updatedAt: LocalDateTime
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	MaintenanceMain: [MaintenanceMain!]! @relationship(type: "MAINTAINS", direction: IN, properties: "MaintainsProperties")
}

type WorkSpaceMaintenanceMain @mutation(operations: []) {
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
	previewScheduler: [Schedule!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	TaskScheduler: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: OUT, properties: "IsScheduledWithProperties")
	maintenanceMains: [MaintenanceMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	documents:[Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
	images:[Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
}


type Maintenance @node(labels: ["Maintenance","Task"]) @mutation(operations: []) {
	id: Int
	name: String
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
	description: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean
	key: String
	owner: String
	requestedbyUsers: [UserVirtualWorkSpace!]! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
	trId: String
	updatedAt: LocalDateTime
	currentStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
	defaultStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
	wocategoryWoCategories: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
	ScheduledBy: [Schedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	SubSchedule: [SubSchedule!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "ParentOfProperties")
	MaintenancePlan: [${Neo4jLabelEnum.MAINTENANCE_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	CheckListValue: [${Neo4jLabelEnum.CHECK_LIST_VALUES}!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: OUT, properties: "ParentOfProperties")
	WorkSpaceMaintenanceMain: [${Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	taskNo: Float
    taskCode: String
} 


# type Document @mutation(operations: []) {
# 	id: Int
# 	labels: [String!]!
# 	canDelete: Boolean
# 	canDisplay: Boolean
# 	createdAt: LocalDateTime
# 	createdAtDate: String
# 	isActive: Boolean
# 	isDeleted: Boolean  isCanceled: Boolean
# 	key: String
# 	name: String
# 	owner: String
# 	trId: String!
# 	updatedAt: LocalDateTime!
# 	updatedAtDate: String!
# 	url: String!
# }

type CheckValue @mutation(operations: []) {
	id: Int
	labels: [String!]!
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: LocalDateTime
	value: String
	Maintenance: [Maintenance!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	CheckItem: [CheckItem!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	Component: [Component!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	FacilityStructure: [FacilityStructure!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	System: [System!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
} 


type ${Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS} @mutation(operations: []) {
	id: Int
	labels: [String]
	name: String
	MaintenancePlan: [${Neo4jLabelEnum.MAINTENANCE_MAIN}!]! @relationship(type: "HAS_STATUS", direction: IN, properties: "ParentOfProperties")
}


type MaintenancePrioritiy @mutation(operations: []) {
    id: Int
    labels: [String!]!
    isDeleted: Boolean  isCanceled: Boolean
    realm: String
    name: String
	code: String
    language: String
    MaintenancePlan: [MaintenanceMain!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
    SupportPlan: [SupportMain!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ParentOfProperties")
}

interface IsScheduledWithProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  isDone: Boolean!
  dateTime: LocalDateTime!
  status: String
}



`;

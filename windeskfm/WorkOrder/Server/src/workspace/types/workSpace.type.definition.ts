import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const WorkSpaceModuleSchema = `#graphql

interface CompletedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!, createdAt: LocalDateTime,
  id:Int
}
interface ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}

interface ClassifiedByProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean, createdAt: LocalDateTime, updatedAt: LocalDateTime,
  id:Int
}
interface CopiedFromProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface UsingWorkspaceAsUserGroupProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface UsingProjectAsUserGroupProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface UsingFolderAsUserGroupProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface HasMemberProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface HasAdminProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean,
  id:Int, createdAt: LocalDateTime, updatedAt: LocalDateTime
}
interface IsDefaultOfProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface HasMaintenancePlanProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}

interface CreatedByProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface AssignedtoProperties  @relationshipProperties { 
	hasDone: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int
}

interface HasVirtualRelationProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface HasVirtualRelationProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}

interface TaskTypeProperties  @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
  taskId: Int
}


interface WillApproveByProperties @relationshipProperties {
  id:Int

  pproveType: String
  isDeleted: Boolean  isCanceled: Boolean!
  nextStateId: Int
  signIsRequired:Boolean
  stateId: Int
}
interface WillAssignToProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!
}  

interface SubSlaNextApproverGroupProperties @relationshipProperties {
	id:Int
	isDeleted: Boolean  isCanceled: Boolean!
	subSlaId: Int
	createdDate: LocalDateTime
	deletedDate: LocalDateTime
    deleteType: String
  }  

  interface SubSlaApproverProperties @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean!
	id:Int
	createdDate: LocalDateTime
	deletedDate: LocalDateTime
	deleteType: String
  
  } 

type WorkSpace @mutation(operations: [UPDATE]) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!

	classifiedByWorkSpaceType: [WorkSpaceType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ClassifiedByProperties")
	copiedFromProjectType: [ProjectType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "CopiedFromProperties")

	createdByUser: [UserVirtualWorkSpace!]! @relationship(type: "CREATED_BY", direction: OUT, , properties: "CreatedByProperties")
	hasMemberUsers: [UserVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")
	# hasVirtualRelationContacts: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	# facilityStructureResources: [Resources!]! @relationship(type: "HAS_STRUCTURE", direction: OUT, properties: "HasStructureProperties")
	# assetResources: [Resources!]! @relationship(type: "HAS_ASSET", direction: OUT, properties: "HasStructureProperties")
	# systemResources: [Resources!]! @relationship(type: "HAS_SYSTEM", direction: OUT, properties: "HasStructureProperties")
	isDefaultOfUsers: [UserVirtualWorkSpace!]! @relationship(type: "IS_DEFAULT_OF", direction: OUT, properties: "IsDefaultOfProperties")

	usingWorkspaceAsUserGroupUserGroups: [UserGroupVirtualWorkSpace!]! @relationship(type: "USING_WORKSPACE_AS_USER_GROUP", direction: OUT, properties: "UsingWorkspaceAsUserGroupProperties")
	workflows: [WorkSpaceWorkFlowMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	WorkSpaceMaintenanceMains: [WorkSpaceMaintenanceMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "UsingWorkspaceAsUserGroupProperties")

	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	owner: String
	tag: [String]
	updatedAt: LocalDateTime
	isActive: Boolean
	isArchived: Boolean
	createdAt: LocalDateTime
    parentOfWorkSpace:  [WorkSpaceMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tasks:  [TaskGeneral!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	taskTypes:  [TaskType!]! @relationship(type: "USE", direction: OUT, properties: "TaskTypeProperties")
	timezone:  String
	category: String
	documents: [Document!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	DMN2: [DMN2!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    
	
	workSpaceEnvironments: WorkSpaceEnvironment! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

}




type UserGroupVirtualWorkSpace @node(labels: ["UserGroup","Virtual"]) ${
  process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'
}  {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	referenceId: String
	referenceLabel: [String]
	updatedAt: LocalDateTime
	url: String
	urlType: String
	statesWillApproveBy: [WorkSpaceWorkFlowState!]! @relationship(type: "WILL_APPROVE_BY", direction: IN, properties: "WillApproveByProperties")
 	statesWillAssignTo: [WorkSpaceWorkFlowState!]! @relationship(type: "WILL_ASSIGN_TO", direction: IN, properties: "WillAssignToProperties")
	hasMemberUsers: [UserVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")
	workSpacesUsingWorkspaceAsUserGroup: [WorkSpace!]! @relationship(type: "USING_WORKSPACE_AS_USER_GROUP", direction: IN, properties: "UsingWorkspaceAsUserGroupProperties")
	
	userGroupForSubSlaOut: [UserGroupVirtualWorkSpace!]!  @relationship(type: "SUB_SLA_NEXT_APPROVER_GROUP", direction: OUT, properties: "SubSlaNextApproverGroupProperties")
    userGroupForSubSlaIn: [UserGroupVirtualWorkSpace!]!  @relationship(type: "SUB_SLA_NEXT_APPROVER_GROUP", direction: IN, properties: "SubSlaNextApproverGroupProperties")

	approverForSubSla: [SubSla!]!  @relationship(type: "SUB_SLA_APPROVER", direction: IN, properties: "SubSlaApproverProperties")

	email: String
    issueRequestType: [IssueRequestType!]! @relationship(type: "ISSUE_REQUEST_TYPE", direction: OUT, properties: "ClassifiedByProperties")
	isDefault: Boolean

	hasGroupAdminUsers: [UserVirtualWorkSpace!]! @relationship(type: "HAS_GROUP_ADMIN", direction: OUT, properties: "HasAdminProperties")
}   



type ${Neo4jLabelEnum.FOLDER}  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	description: String!
	folderType: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isPublic: Boolean!
	key: String!
	name: String!
	owner: String!
	tag: [String]!
	updatedAt: LocalDateTime!
	workSpaceParentOf: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	projectParentOf: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	folderParentOf: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    usingFolderAsUserGroupUserGroups: [UserGroupVirtualWorkSpace!]! @relationship(type: "USING_FOLDER_AS_USER_GROUP", direction: OUT, properties: "UsingFolderAsUserGroupProperties")
	hasMemberUsers: [UserVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")

	workSpace(containerId: Int!, realm: String!): Int @cypher(statement: """match(m {isDeleted:false, isCanceled:false})<-[:PARENT_OF* {isDeleted:false, isCanceled:false}]-
									(n:WorkSpace {isDeleted:false, isCanceled:false})<-[:PARENT_OF]-(k:WorkSpaces {isDeleted:false, isCanceled:false, realm: $realm})
									where id(m)= $containerId return id(n) as workSpaceId""",columnName: "workSpaceId")
	documents: [Document!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.PROJECT}  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	description: String!
	folderType: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isPublic: Boolean!
	key: String!
	name: String!
	owner: String!
	tag: [String]!
	updatedAt: LocalDateTime!
	startDate: LocalDateTime!
    dueDate: LocalDateTime!
	workSpaceParentOf: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	projectParentOf: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	folderParentOf: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	usingProjectAsUserGroupUserGroups: [UserGroupVirtualWorkSpace!]! @relationship(type: "USING_PROJECT_AS_USER_GROUP", direction: OUT, properties: "UsingProjectAsUserGroupProperties")
	hasMemberUsers: [UserVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")

	workSpace(containerId: Int!, realm: String!): Int @cypher(statement: """match(m {isDeleted:false, isCanceled:false})<-[:PARENT_OF* {isDeleted:false, isCanceled:false}]-
									(n:WorkSpace {isDeleted:false, isCanceled:false})<-[:PARENT_OF]-(k:WorkSpaces {isDeleted:false, isCanceled:false, realm: $realm})
									where id(m)= $containerId return id(n) as workSpaceId""",columnName: "workSpaceId")
	documents: [Document!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}	

type UserVirtualWorkSpace @node(labels: ["User","Virtual"]) @mutation(operations: [UPDATE]) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
	isCanceled: Boolean
	key: String
	name: String
	userName: String
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String


	userGroupsHasMember: [UserGroupVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesHasMember: [WorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesIsDefaultOf: [WorkSpace!]! @relationship(type: "IS_DEFAULT_OF", direction: IN, properties: "IsDefaultOfProperties")
	statesAssignedto: [WorkSpaceWorkFlowState!]! @relationship(type: "ASSIGNEDTO", direction: IN, properties: "AssignedtoProperties")
	userOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")
	nameOriginal: String @customResolver(requires: "referenceId referenceLabel url urlType")
	faultsCreatedby: [FaultTask!]! @relationship(type: "CREATEDBY", direction: IN, properties: "CreatedByProperties")
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedby: [FaultTask!]! @relationship(type: "REQUESTEDBY", direction: IN, properties: "RequestedByProperties")

	parentOfUser: UserMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	

	spareAdderUsersForRequest: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_REQUEST", direction: IN, properties: "SpareAdderForRequestProperties")
	spareAdderUsersForDeliver: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_DELIVER", direction: IN, properties: "SpareAdderForDeliverProperties")
	spareAdderUsersForUse: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_USE", direction: IN, properties: "SpareAdderForUseProperties")
 
    resourcesAdderUsersForRequest: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_REQUEST", direction: IN, properties: "ResourcesAdderForRequestProperties")
	resourcesAdderUsersForDeliver: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_DELIVER", direction: IN, properties: "ResourcesAdderForDeliverProperties")
	resourcesAdderUsersForUse: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_USE", direction: IN, properties: "ResourcesAdderForUseProperties")

	deliveredMaterials: [UserMaterialDeliverDetail!]! @relationship(type: "USER_DELIVERED_MATERIAL", direction: OUT, properties: "ParentOfProperties")	
	usedMaterials: [UserMaterialUseDetail!]! @relationship(type: "USER_USED_MATERIAL", direction: OUT, properties: "ParentOfProperties")	
	isSystemUser: Boolean
	tanent: String
	completedBy:[TaskGeneral!]! @relationship(type: "COMPLETEDBY", direction: IN, properties: "CompletedByProperties")
	defaultLocation: [FacilityStructureVirtualTask!]! @relationship(type: "DEFAULT_LOCATION", direction: OUT, properties: "ParentOfProperties")
	}

 `;

export default WorkSpaceModuleSchema;

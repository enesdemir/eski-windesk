import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const WorkFlowModuleSchema = `#graphql

interface BlockSlaProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface AssignedtoProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
 
  assignedDate: LocalDateTime
  hasDone: Boolean
  taskId: Int
   pre_assignedUser: String
}

interface ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean, updatedAt:LocalDateTime,
  id:Int
}
interface DefaultStateProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!
  taskId:Int
}
interface CurrentStateProperties @relationshipProperties {
  id:Int
	hasDone: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int
  hasAssignedToUser: Boolean

  hasApproved: Boolean
  hasApprovedDate: Boolean
  startDate: LocalDateTime
  userStartDate: LocalDateTime
  userEndDate: LocalDateTime
  selectedState: Int
}

interface WillApproveByProperties @relationshipProperties {
  id:Int

  pproveType: String
  isDeleted: Boolean  isCanceled: Boolean!
  nextStateId: Int
  signIsRequired:Boolean
  stateId: Int!
}
interface WillAssignToProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!
}  

interface NextStateProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}

interface WillAllowedRejectStateProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  nextStateId:Int
}

interface TaskNextStateProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
}

interface AssignedtoProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
  assignedDate: LocalDateTime
  hasDone: Boolean
  pre_assignedUser: String
}

interface ApprovedUsertoProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
  groupId:Int
  hasDone: Boolean
  approvedDate: LocalDateTime
}

interface ApprovedUserGrouptoProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
  hasDone: Boolean
  approvedDate: LocalDateTime
}

interface RejectedUserGrouptoProperties @relationshipProperties { 
  id: Int
  groupId: Int
  hasDone: Boolean
  isDeleted: Boolean  isCanceled: Boolean!
  rejectedDate: LocalDateTime
  taskId: Int
  description: String
}
interface RejectedByGroupProperties @relationshipProperties { 
  id: Int
  description:	String
  hasDone: Boolean
  isCanceled: Boolean
  isDeleted: Boolean
  rejectedDate:	LocalDateTime
  taskId:	Int
}
interface RejectedByUserProperties @relationshipProperties { 
  id: Int
  groupId: Int
  description:	String
  hasDone: Boolean
  isCanceled: Boolean
  isDeleted: Boolean
  rejectedDate:	LocalDateTime
  taskId:	Int
}


interface HasProperties @relationshipProperties {
  id:Int
	isDeleted: Boolean  isCanceled: Boolean!
	workSpaceId: Int
 }
 interface WorkFlowTaskTypeProperties @relationshipProperties { 
  id: Int
  isDeleted: Boolean  isCanceled: Boolean!
  workSpaceId: Int
}

type WorkSpaceWorkFlowMain @node(labels:["WorkFlows"]) @mutation(operations: []) {
  id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	owner: String
	#realm: String
	workSpacesParentOf: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfWorkFlows: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime

  rootParentOf: [WorkOrderRoot!]!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type WorkSpaceWorkFlow  @node(labels:["WorkFlow"])  {
  id: Int @unique
	labels: [String]

  key: String
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean  isCanceled: Boolean
  canDelete: Boolean
  className: String
  default: Boolean

  tag: [String]
  name: String
  code: String
  description: String
  referenceId: Int

  #workSpaceId: String ???

  parentOfCancelledStates: [WorkSpaceWorkFlowCancelledStates!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfDeferredStates: [WorkSpaceWorkFlowDeferredStates!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfDoneStates: [WorkSpaceWorkFlowDoneStates!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfWorkingStates: [WorkSpaceWorkFlowWorkingStates!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
  
  parentOfMainStates:[WorkSpaceWorkFlowMainStates!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

   
  workFlowsParentOf: [WorkSpaceWorkFlowMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  taskType: [TaskType!]! @relationship(type: "WORKFLOW_TASK_TYPE", direction: OUT, properties: "WorkFlowTaskTypeProperties")
  slas: [Sla!]! @relationship(type: "HAS", direction: OUT, properties: "HasProperties")
  sourceWorkFlow: [WorkSpaceWorkFlow!]! @relationship(type: "EXTENTED_WORKFLOW", direction: OUT, properties: "ParentOfProperties")
}

type WorkSpaceWorkFlowState  @node(labels:["State"]) @mutation(operations: []) {
  id: Int @unique
	labels: [String]
  isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
  canDelete: Boolean!
  key: String
  name: String
  isDefault: Boolean
	isFinalState: Boolean
  willAllowedRejectStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "WILL_ALLOWED_REJECT_STATE", direction: OUT, properties: "WillAllowedRejectStateProperties")
	statesWillAllowedRejectState: [WorkSpaceWorkFlowState!]! @relationship(type: "WILL_ALLOWED_REJECT_STATE", direction: IN, properties: "WillAllowedRejectStateProperties")
  nextStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "NEXT_STATE", direction: OUT, properties: "NextStateProperties")
	statesNextState: [WorkSpaceWorkFlowState!]! @relationship(type: "NEXT_STATE", direction: IN, properties: "NextStateProperties")
	
  ################## Planlı maintenance ve support modülünde kullanılmaktadır  ############
  maintenanceCurrentState: [Maintenance!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	maintenanceDefaultState: [Maintenance!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  supportCurrentState: [Support!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	supportDefaultState: [Support!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  #########################################################################################

  maintenanceTaskCurrentState: [MaintenanceTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	maintenanceTaskDefaultState: [MaintenanceTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  supportTaskCurrentState: [SupportTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	supportTaskDefaultState: [SupportTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  
  issueCurrentState: [IssueTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	issueDefaultState: [IssueTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  additionalSupportCurrentState: [AdditionalSupportTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	additionalSupportDefaultState: [AdditionalSupportTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  faultCurrentState: [FaultTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	faultDefaultState: [FaultTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  materialRequestCurrentState: [MaterialRequestTask!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	materialRequestDefaultState: [MaterialRequestTask!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")

  currentState: [TaskGeneral!]! @relationship(type: "CURRENT_STATE", direction: IN, properties: "CurrentStateProperties")
	defaultState: [TaskGeneral!]! @relationship(type: "DEFAULT_STATE", direction: IN, properties: "DefaultStateProperties")
  #diğer task çetiştleri aynı şekilde buraya yazılacak MaterialTask, IssueTask.. gibi


	willApproveByUserGroups: [UserGroupVirtualWorkSpace!]! @relationship(type: "WILL_APPROVE_BY", direction: OUT, properties: "WillApproveByProperties")
	willAssignToUserGroups: [UserGroupVirtualWorkSpace!]! @relationship(type: "WILL_ASSIGN_TO", direction: OUT, properties: "WillAssignToProperties")


	 doneStatesParentOf: [WorkSpaceWorkFlowDoneStates!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
   workingStatesParentOf: [WorkSpaceWorkFlowWorkingStates!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
   deferredStatesParentOf: [WorkSpaceWorkFlowDeferredStates!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
   cancelledStatesParentOf: [WorkSpaceWorkFlowCancelledStates!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
   ## Yukarıdaki 4 relationun hepsini kapsar. (sorgu amaçlı) 
   mainStatesParentOf: [WorkSpaceWorkFlowMainStates!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

  statesTaskNextState: [WorkSpaceWorkFlowState!]! @relationship(type: "TASK_NEXT_STATE", direction: IN, properties: "TaskNextStateProperties")
	taskNextStateStates: [WorkSpaceWorkFlowState!]! @relationship(type: "TASK_NEXT_STATE", direction: OUT, properties: "TaskNextStateProperties")

  assignedUser: [UserVirtualWorkSpace!]! @relationship(type: "ASSIGNEDTO", direction: OUT, properties: "AssignedtoProperties")
  rejectedByUser: [UserVirtualWorkSpace!]! @relationship(type: "REJECTEDBY", direction: OUT, properties: "RejectedByUserProperties")
  approvedByUser: [UserVirtualWorkSpace!]! @relationship(type: "APPROVEDBY", direction: OUT, properties: "ApprovedUsertoProperties")
  rejectedByGroup: [UserGroupVirtualWorkSpace!]! @relationship(type: "REJECTEDBY", direction: OUT, properties: "RejectedByGroupProperties")
  approvedByGroup: [UserGroupVirtualWorkSpace!]! @relationship(type: "APPROVEDBY", direction: OUT, properties: "ApprovedUserGrouptoProperties")

  slasOfblockState: [Sla!]! @relationship(type: "BLOCK_SLA", direction: IN, properties: "BlockSlaProperties") 

  assignedUserFilteredByTaskWhichOnUser(referenceId: String!):  [UserVirtualWorkSpace]
  @cypher(
      statement: """
      MATCH (user:User {isDeleted:false, isCanceled:false , referenceId: $referenceId})<-[:ASSIGNEDTO {isDeleted:false, isCanceled:false, hasDone: false, taskId: id(task)}]-(state:State)<-[:CURRENT_STATE {isDeleted:false, isCanceled:false, hasDone:false, hasAssignedToUser: true}]-(task:Task {isDeleted:false, isCanceled:false})
      RETURN DISTINCT(task) as task
      """,
      columnName: "task"
  ),
  isDMN: Boolean,
  isSubSlaTimeExtentionState: Boolean 
  referenceId: Int

   sourceWorkState: [WorkSpaceWorkFlowState!]! @relationship(type: "EXTENTED_STATE", direction: OUT, properties: "ParentOfProperties")

   #defaultStateOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE_BY", direction: OUT, properties: "ParentOfProperties")
  isAutoAssign: Boolean
  hasAutoNote: Boolean
  isRequestTypeEditable: Boolean
  isAllowRelatedIssueCreation: Boolean
  defaultRootCause: [RootCause!]! @relationship(type: "DEFAULT_ROOT_CAUSE", direction: OUT, properties: "ParentOfProperties")

  isExcluded: Boolean
  stateColor: String
  isRelatedIssueTargetState: Boolean
  isIdentityCardState: Boolean
  canceledState: Boolean
  isAnnex22State: Boolean
}

type WorkSpaceWorkFlowDoneStates  @node(labels:["DoneStates"]) @mutation(operations: []) {
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	parentOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workFlowsParentOf: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  referenceId: Int
}

type WorkSpaceWorkFlowDeferredStates @node(labels:["DeferredStates"]) @mutation(operations: []) {
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	parentOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workFlowsParentOf: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  referenceId: Int
}


type WorkSpaceWorkFlowCancelledStates @node(labels:["CancelledStates"]) @mutation(operations: []) {
   id: Int @unique
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
  parentOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workFlowsParentOf: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  referenceId: Int
}


type WorkSpaceWorkFlowWorkingStates @node(labels:["WorkingStates"]) @mutation(operations: []) {
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	parentOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workFlowsParentOf: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  referenceId: Int
}


type WorkSpaceWorkFlowMainStates @node(labels:["MainState"]) @mutation(operations: []) {
  id: Int @unique
	labels: [String]
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String
	parentOfStates: [WorkSpaceWorkFlowState!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	workFlowsParentOf: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  referenceId: Int
}

 `;

export default WorkFlowModuleSchema;

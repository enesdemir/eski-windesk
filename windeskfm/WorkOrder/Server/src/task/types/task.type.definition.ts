import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';

export const TaskModuleSchema = `#graphql

scalar Double 

interface HasVirtualRelationProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface RequestedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface CompletedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!, createdAt: LocalDateTime,
  id:Int
}
interface SubSlaExtendedTimeProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface PriorityProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean! 
  id:Int , createdAt: LocalDateTime, updatedAt: LocalDateTime
}
interface RootCauseProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface RootCauseProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!, createdAt: LocalDateTime, updatedAt: LocalDateTime
  id:Int
}
interface RequestedComponentsProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface RequestTypeProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!, createdAt: LocalDateTime, updatedAt: LocalDateTime,
  id:Int
}
interface WoCategoryProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!,  createdAt: LocalDateTime, updatedAt: LocalDateTime,
  id:Int
  
}
interface RequestedSpacesProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface OriginatedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface TemplatedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
}
interface DependedOnProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  taskId: Int
  taskTemplateType: String
}
interface ParentOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface ParentOfPropertiesForCall @relationshipProperties {
  isRepeatedly: Boolean
  isDeleted: Boolean  
  isCanceled: Boolean
  createdAt:LocalDateTime
  id:Int
}
interface DefaultStateProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  taskId:Int
}
interface CurrentStateProperties @relationshipProperties {
  id: Int
  isDeleted: Boolean  isCanceled: Boolean!
  hasAssignedToUser: Boolean
  hasDone: Boolean
  isGroupSelected : Boolean
  startDate:LocalDateTime
  endDate:LocalDateTime
  userStartDate:LocalDateTime
  userEndDate:LocalDateTime
  hasApproved: Boolean
  approvedDate: LocalDateTime
  taskId: Int
  selectedUserGroupId: Int
  escalationJobId: String
  autoSentToNextState: Boolean
  selectedState: Int
  selectedStateName: String  # Add this field to avoid additional lookups
  requestedGroupBy: String
  requestedUserBy: String
  stateWhicCalledSubSlaTimeExtentionState:String 
  requestedAt: LocalDateTime
  time: String
  deliveredTime: String
  hasRejected: Boolean
  rejectedDate: LocalDateTime

  initial: Boolean  # for first current state relation initial =  true (if default state has one more current state realtions)
  valid: Boolean #valid for sla (one more sla can be added to task but only one is valid)
  readedForExtendedTimeReCalculate: Boolean
  key: String
}
 
 
interface TTWorkflowTaskTypeProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  workSpaceId: Int
}

interface TaskTypeDependedOnMainWorkFlowRelationProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  taskTemplateType: String
}
 
 
interface SlaTaskProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!, createdAt: LocalDateTime, canceledDate: LocalDateTime,
   updatedAt: LocalDateTime, slaCalculationPenaltyRate: String, slaCalculationErrorScore: String

}
 
interface SubSlaTaskProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!
  totalTime: Float
  realTime: Float
  blockStatesTime: Float
  blockStateRealTime: Float
  isDone: Boolean
  isSucces: Boolean
  subSlaStartDate: LocalDateTime
  subSlaEndDate: LocalDateTime
  isContinue: Boolean
  isRequestedExtendTime: Boolean
  extendTime: Float
 
  expectedEndTime: LocalDateTime
  delayPeriod: Int


 
}
interface SubSlaTaskOutProperties @relationshipProperties {
  id:Int
  isDeleted: Boolean  isCanceled: Boolean!
  isDone: Boolean
  subSlaStartDate: LocalDateTime
  expectedEndTime: LocalDateTime
  delayPeriod: Int
}
interface OriginatedByProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface ExtendTimeRequestProperties  @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
        
interface RequestedspareofProperties @relationshipProperties {
  amount: Float
  isDeleted: Boolean  isCanceled: Boolean!
}
interface RequestedResourcesOfProperties @relationshipProperties {
  amount: Float
  isDeleted: Boolean  isCanceled: Boolean!
}
interface RequestedComponentsProperties  @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface RequestedSpacesProperties  @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface CreatedByProperties  @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
 
interface EffortProperties @relationshipProperties {
  isDeleted: Boolean  
  isCanceled: Boolean!
  
}
 
interface UsedSparePartsProperties @relationshipProperties {
  id:Int
  amount:Float
  hasApproved:Boolean
  isCanceled:Boolean
  isDeleted:Boolean
}
 
interface UsedResourcesPartsProperties @relationshipProperties {
  id:Int
  amount:Float
  hasApproved:Boolean
  isCanceled:Boolean
  isDeleted:Boolean
}
 
interface NotesProperties @relationshipProperties {
  id:Int
  isDeleted:Boolean
  isCanceled:Boolean
}
 
interface NoteOwnerProperties @relationshipProperties {
  id:Int
  # canDelete:Boolean
  # createdAt:LocalDateTime
  isCanceled:Boolean
  isDeleted:Boolean
  # key:String
  # name:String
  # referenceId:String
  # referenceLabel:[String]
  # updatedAt:LocalDateTime
  # url:String
  # urlType:String
  taskId: Int
}

interface NoteHasStateProperties @relationshipProperties {
  id:Int
  isCanceled:Boolean
  isDeleted:Boolean
  taskId: Int
}

interface DeletedByProperties @relationshipProperties {
  id:Int
  isCanceled:Boolean
  isDeleted:Boolean
  createdAt:LocalDateTime
}
 
interface DeliveredSparesProperties @relationshipProperties {
  id:Int
  amount:Double
  hasApproved:Boolean
  isCanceled:Boolean
  isDeleted:Boolean
  wareHouseId:String
  hasRejected: Boolean
}
 
interface DocumentsProperties @relationshipProperties {
  id:Int
  isDeleted:Boolean
  isCanceled:Boolean
}
 
 
 
interface DeliveredResourcesofProperties @relationshipProperties {
  id: Int,
  amount:Double!
  hasApproved: Boolean
  isCanceled:Boolean
  isDeleted:Boolean
  wareHouseId: String
  hasRejected: Boolean

}
 
interface DeliveredspareofProperties @relationshipProperties {
  id: Int,
  amount:Double
  hasApproved: Boolean
  isCanceled:Boolean
  isDeleted:Boolean
  wareHouseId: String
  hasRejected: Boolean
}
 
interface CheckListValueProperties @relationshipProperties {
  id: Int,
  isCanceled:Boolean,
  isDeleted:Boolean,
}
 
interface OtherSystemProperties @relationshipProperties {
  id: Int,
  isCanceled:Boolean,
  isDeleted:Boolean,
}
 
type TaskSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  taskSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:TaskSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 

type IssueSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  issueSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:IssueSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 

type FaultSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  faultSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:FaultSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 
type SupportSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  supportSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:SupportSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 
type MaterialRequestSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  materialRequestSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:MaterialRequestSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 
type AdditionalSupportSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  additionalSupportSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:AdditionalSupportSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 

type MaintenanceSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  maintenanceSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:MaintenanceSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 

type EscalationSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  escalationSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:EscalationSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 


type ComplaintSequence  @mutation(operations: [UPDATE]) {
  id: Int @unique
  complaintSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:ComplaintSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 




enum SlaTypeEnum {
  serviceDeficiency
  usageDeficiencyHalf
  usageDeficiencyComplete
}


 
type TaskCommon  @node(labels: ["$context.taskTypeLabel", "Task"])  @mutation(operations: [CREATE, UPDATE, DELETE]) {
    id: Int @unique
    labels: [String!]
 
    taskNo: Float
    taskCode: String
    slaType: SlaTypeEnum
  
    #### STANDART PROPS ###################
 
    owner: String
    key: String!
    isActive: Boolean!
    isDeleted: Boolean!
    isCanceled: Boolean!
    canDisplay: Boolean!
    canDelete: Boolean!
    createdAt: LocalDateTime!
    updatedAt: LocalDateTime!
    createdAtDate: String!
    updatedAtDate: String!
    trId: String!
 
    ####PARAMETRIC PROPS ###################
 
    appointmentDate: LocalDateTime
    dueDate: LocalDateTime
    name:String
    description:String
    tag: [String]
    timeZone: String!
    rootCauseDescription: String
    isHelpDesk: Boolean
 
    #### PARAMETRIC RELIN ########### (Relations with workorder properties) ####
 
    priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
    requestType: [RequestType!]! @relationship(type: "REQUESTTYPE", direction: OUT, properties: "RequestTypeProperties")
    woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
    rootCause: [RootCause!]! @relationship(type: "ROOTCAUSE", direction: OUT, properties: "RootCauseProperties") 

    supportWoCategory: [SupportWoCategory!]! @relationship(type: "SUPPORTWOCATEGORY", direction: OUT, properties: "PriorityProperties")
    supportType: [SupportType!]! @relationship(type: "SUPPORTTYPE", direction: OUT, properties: "PriorityProperties")
    issueRequestType: [IssueRequestType!]! @relationship(type: "ISSUEREQUESTTYPE", direction: OUT, properties: "PriorityProperties")
    additionalSupportRequestType: [AdditionalSupportRequestType!]! @relationship(type: "ADDITIONALSUPPORTREQUESTTYPE", direction: OUT, properties: "PriorityProperties")


    note: [Note!]! @relationship(type: "NOTE", direction: OUT, properties: "NotesProperties")
    effort: [Effort!]! @relationship(type: "EFFORT", direction: OUT, properties: "EffortProperties")
 
    originiatedBy: [TaskGeneral!]!  @relationship(type: "ORIGINIATEDBY", direction: OUT, properties: "OriginatedByProperties")
    templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
 
 
    #### PARAMETRIC RELOUT ########### (Relations with others services properties) ####
 
    createdBy: [UserVirtualWorkSpace!]! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
    requestedBy: [UserVirtualWorkSpace!]! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
    requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
    requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
    
    usedSpareOf     : [Spare!]! @relationship(type: "USEDSPAREOF", direction: OUT, properties: "UsedSparePartsProperties")
    usedResourcesOf : [Resource!]! @relationship(type: "USEDRESOURCESOF", direction: OUT, properties: "UsedResourcesPartsProperties")
    requestedSpareOf     : [Spare!]! @relationship(type: "REQUESTEDSPAREOF", direction: OUT, properties: "RequestedspareofProperties")
    requestedResourcesOf : [Resource!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: OUT, properties: "RequestedResourcesOfProperties")
    deliveredSpareOf     : [Spare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties")
    deliveredResourcesOf : [Resource!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: OUT, properties: "DeliveredResourcesofProperties")
  
 
    #### NON PARAMETRIC RELIN ########### (Relations with workorder properties) ####
 
    workSpace: [WorkSpace!]! @relationship(type: "WORKSPACE_OF", direction: IN, properties: "ParentOfProperties")
    workSpaceParentOf: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    project: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    folder: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  
    depended_on: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
    currentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
    defaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
    sla: [Sla!]! @relationship(type: "${RelationName.SLA_TASK}", direction: IN, properties: "SlaTaskProperties")
    subSla: [SubSla!]! @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: IN, properties: "SubSlaTaskProperties")
 
    subSlaOut: [SubSla!]! @relationship(type: "${
      RelationName.SUB_SLA_TASK_OUT
    }", direction: OUT, properties: "SubSlaTaskOutProperties")

    #### OTHER SYSTEM'S PROPS AND RELATIONS ################
 
    fromIntegration: Boolean
    integrationSource: String
    integrationCode: String
    integrationTransactionId: String
    referenceId: [OtherSystemInfo!]! @relationship(type: "OTHER_SYSTEM", direction: OUT, properties: "OtherSystemProperties")

    finished: Boolean
    rejected: Boolean


     call: [Call!]! @relationship(type: "CALLED_BY", direction: IN, properties: "ParentOfPropertiesForCall")
     otherCall: [Call!]! @relationship(type: "OTHER_CALLED_BY", direction: IN, properties: "ParentOfPropertiesForCall")
     disputeCall: [Call!]! @relationship(type: "HAS_DISPUTE", direction: OUT, properties: "ParentOfPropertiesForCall")


     completedBy:UserVirtualWorkSpace! @relationship(type: "COMPLETEDBY", direction: OUT, properties: "CompletedByProperties")
      completedByGroup:UserGroupVirtualWorkSpace! @relationship(type: "COMPLETEDBYGROUP", direction: OUT, properties: "CompletedByProperties")
  
      canceledBy: UserVirtualWorkSpace! @relationship(type: "CANCELEDBY", direction: OUT, properties: "CompletedByProperties")
      canceledByRequester: Boolean
      isIdentityCardTask: Boolean
   }
 
type ${Neo4jLabelEnum.FAULT_TASK}  @node(labels: ["Task","Fault"])  @mutation(operations: [UPDATE]) {
  ######################################### default props and relations ###################################
    id: Int @unique
    labels: [String!]
 
    owner: String
    key: String!
    isActive: Boolean!
    isDeleted: Boolean  isCanceled: Boolean!
    canDisplay: Boolean!
    canDelete: Boolean!
    createdAt: LocalDateTime!
    updatedAt: LocalDateTime!
    createdAtDate: String!
    updatedAtDate: String!
    trId: String!
    
    parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    # parentProject: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    # parentFolder: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  ####################################### props and relations from task type tree ########################################3
    appointmentDate: LocalDateTime!
    dueDate: LocalDateTime!
    name:String
    description:String
    tag: [String]
    createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
    originiatedBy: [MaterialRequestTask!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
    templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
    workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
 
    workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
    workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
 
    sla: [Sla!]! @relationship(type: "${RelationName.SLA_TASK}", direction: IN, properties: "SlaTaskProperties")
    subSla: [SubSla!]! @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: IN, properties: "SubSlaTaskProperties")
 
    priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
    requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
    woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
 
    requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
    requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
    requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
 
    usedSpare : [Spare!]! @relationship(type: "USEDSPAREOF", direction: OUT, properties: "UsedSparePartsProperties")

     finished: Boolean
     rejected: Boolean
     completedBy:UserVirtualWorkSpace! @relationship(type: "COMPLETEDBY", direction: OUT, properties: "CompletedByProperties")
     completedByGroup:UserGroupVirtualWorkSpace! @relationship(type: "COMPLETEDBYGROUP", direction: OUT, properties: "CompletedByProperties")
   }
 
 
 
   type ${
     Neo4jLabelEnum.MATERIAL_REQUEST_TASK
   }  @node(labels: ["Task","MaterialRequest"])  @mutation(operations: [UPDATE])  {
    ######################################### default props and relations ###################################
      id: Int @unique
      labels: [String]
      owner: String
      key: String!
      isActive: Boolean!
      isDeleted: Boolean  isCanceled: Boolean!
      canDisplay: Boolean!
      canDelete: Boolean!
      createdAt: LocalDateTime!
      updatedAt: LocalDateTime!
      createdAtDate: String!
      updatedAtDate: String!
      trId: String!
      
      parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
      name:String
      description:String
      tag: [String]
      originiatedBy: [FaultTask!]!  @relationship(type: "ORIGINATED_BY", direction: OUT, properties: "OriginatedByProperties")
      templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
      workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
 
      workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
      workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
 
      sla: [Sla!]! @relationship(type: "${RelationName.SLA_TASK}", direction: IN, properties: "SlaTaskProperties")
      subSla: [SubSla!]! @relationship(type: "${
        RelationName.SUB_SLA_TASK
      }", direction: IN, properties: "SubSlaTaskProperties")
 


      documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "DocumentsProperties")
      images: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "DocumentsProperties")

      requestedspareofSpares: [Spare!]! @relationship(type: "REQUESTEDSPAREOF", direction: OUT, properties: "RequestedspareofProperties")
      deliveredSpares: [Spare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredSparesProperties")
 
      requestedResourcesOf: [Resource!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: OUT, properties: "RequestedResourcesOfProperties")
      # deliveredspareofSpares: [Spare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties")
      deliveredResourcesOf: [Resource!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: OUT, properties: "DeliveredResourcesofProperties")
 
      createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
      requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
      originatedFrom: [TaskGeneral!]!  @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties")
      taskNo: Float
      taskCode: String

       finished: Boolean
       rejected: Boolean

      #priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
      #requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
      #woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
 
      #requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
      #requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
      #requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
     }
 
     type ${Neo4jLabelEnum.ISSUE_TASK}  @node(labels: ["${Neo4jLabelEnum.ISSUE}","Task"])  ${
  process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'
}  {
      ######################################### default props and relations ###################################
        id: Int @unique
        labels: [String]
        owner: String        key: String!
        isActive: Boolean!
        isDeleted: Boolean  isCanceled: Boolean!
        canDisplay: Boolean!
        canDelete: Boolean!
        createdAt: LocalDateTime!
        updatedAt: LocalDateTime!
        createdAtDate: String!
        updatedAtDate: String!
        trId: String!
  
        parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
        name:String
        description:String
        tag: [String]
        originiatedBy: [FaultTask!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
        templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
        workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
  
        workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
        workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
  
        sla: [Sla!]! @relationship(type: "${RelationName.SLA_TASK}", direction: IN, properties: "SlaTaskProperties")
        subSla: [SubSla!]! @relationship(type: "${
          RelationName.SUB_SLA_TASK
        }", direction: IN, properties: "SubSlaTaskProperties")
 
        createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")

         finished: Boolean
         rejected: Boolean

        #priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
        #requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
        #woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
 
        #requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
        #requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
        #requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
       }
 
       type ${Neo4jLabelEnum.ADDITIONAL_SUPPORT_TASK}  @node(labels: ["${
  Neo4jLabelEnum.ADDITIONAL_SUPPORT
}", "Task"])  ${process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'}  {
        ######################################### default props and relations ###################################
          id: Int @unique
          labels: [String]
          owner: String
          key: String!
          isActive: Boolean!
          isDeleted: Boolean  isCanceled: Boolean!
          canDisplay: Boolean!
          canDelete: Boolean!
          createdAt: LocalDateTime!
          updatedAt: LocalDateTime!
          createdAtDate: String!
          updatedAtDate: String!
          trId: String!
    
          parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
          name:String
          description:String
          tag: [String]
          #originiatedBy: [FaultTask!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
          templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
          workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
    
          workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
          workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
    
          sla: [Sla!]! @relationship(type: "${RelationName.SLA_TASK}", direction: IN, properties: "SlaTaskProperties")
          subSla: [SubSla!]! @relationship(type: "${
            RelationName.SUB_SLA_TASK
          }", direction: IN, properties: "SubSlaTaskProperties")
          createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
          #priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
          #requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
          #woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
 
          #requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
          #requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
          #requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
 
          usedResources : [Resource!]! @relationship(type: "USEDRESOURCESOF", direction: OUT, properties: "UsedResourcesPartsProperties")
           finished: Boolean
           rejected: Boolean
         }
         
 
           type ${Neo4jLabelEnum.SLA_EXTENDED_TIME_APPROVE_TASK}  @node(labels: ["${
  Neo4jLabelEnum.SLA_EXTENDED_TIME_APPROVE
}", "Task"])   {
            ######################################### default props and relations ###################################
              id: Int @unique
              labels: [String]
              owner: String
              key: String!
              isActive: Boolean!
              isDeleted: Boolean  isCanceled: Boolean!
              canDisplay: Boolean!
              canDelete: Boolean!
              createdAt: LocalDateTime!
              updatedAt: LocalDateTime!
              createdAtDate: String!
              updatedAtDate: String!
              trId: String!
        
              parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
              name:String
              description:String
              tag: [String]
              originiatedBy: [TaskGeneral!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
              templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
              workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
        
              workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
              workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
              subSla: [SubSla!]! @relationship(type: "${
                RelationName.EXTEND_TIME_REQUEST
              }", direction: IN, properties: "ExtendTimeRequestProperties")
 
              createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")

               finished: Boolean 
               rejected: Boolean

              #priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
              #requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
              #woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
 
              #requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
              #requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
              #requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
                    }
           
 
 
            type ${Neo4jLabelEnum.SUPPORT_TASK}  @node(labels: ["Support","Task"])  @mutation(operations: [UPDATE]) {
                      ######################################### default props and relations ###################################
                        id: Int @unique
                        labels: [String!]
                        
                        owner: String
                        key: String!
                        isActive: Boolean!
                        isDeleted: Boolean  isCanceled: Boolean!
                        canDisplay: Boolean!
                        canDelete: Boolean!
                        createdAt: LocalDateTime!
                        updatedAt: LocalDateTime!
                        createdAtDate: String!
                        updatedAtDate: String!
                        trId: String!
                        
                        parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                        # parentProject: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                        # parentFolder: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                      ####################################### props and relations from task type tree ########################################3
                        appointmentDate: LocalDateTime!
                        dueDate: LocalDateTime!
                        name:String
                        description:String
                        tag: [String]
                        createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
                        originiatedBy: [MaterialRequestTask!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
                        templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
                        workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
                    
                        workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
                        workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
                    
                        sla: [Sla!]! @relationship(type: "${
                          RelationName.SLA_TASK
                        }", direction: IN, properties: "SlaTaskProperties")
                        subSla: [SubSla!]! @relationship(type: "${
                          RelationName.SUB_SLA_TASK
                        }", direction: IN, properties: "SubSlaTaskProperties")
                    
                        priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
                        requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
                        woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
                    
                        requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
                        requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
                        requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
                        
                         finished: Boolean
                         rejected: Boolean
                       }
 
      type TaskGeneral  @node(labels: ["Task"])   {
 
                id: Int @unique
                key:String
                labels: [String]

                taskNo: Float
                taskCode: String
                slaType: SlaTypeEnum
   
                isActive: Boolean!
                isDeleted: Boolean  isCanceled: Boolean!
                name: String
                description: String
                appointmentDate: LocalDateTime
                createdAt: LocalDateTime
                updatedAt:LocalDateTime
                timeZone: String
                rootCauseDescription: String
                isHelpDesk: Boolean
                
                sla: [Sla!]! @relationship(type: "${
                  RelationName.SLA_TASK
                }", direction: IN, properties: "SlaTaskProperties")
                subSla: [SubSla!]! @relationship(type: "${
                  RelationName.SUB_SLA_TASK
                }", direction: IN, properties: "SubSlaTaskProperties")
                subSlaOut: [SubSla!]! @relationship(type: "${
                  RelationName.SUB_SLA_TASK_OUT
    }", direction: OUT, properties: "SubSlaTaskOutProperties")



                workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
 
                workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
                workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")

                parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                workSpace: [WorkSpace!]! @relationship(type: "WORKSPACE_OF", direction: IN, properties: "ParentOfProperties")

                #28Eyl2024
                project: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                folder: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                
 
                priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
                requestType: [RequestType!]! @relationship(type: "REQUESTTYPE", direction: OUT, properties: "RequestTypeProperties")
                woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
                rootCause: [RootCause!]! @relationship(type: "ROOTCAUSE", direction: OUT, properties: "RootCauseProperties")

                issueRequestType: [IssueRequestType!]! @relationship(type: "ISSUEREQUESTTYPE", direction: OUT, properties: "PriorityProperties")
                additionalSupportRequestType: [AdditionalSupportRequestType!]! @relationship(type: "ADDITIONALSUPPORTREQUESTTYPE", direction: OUT, properties: "PriorityProperties")
 
                referenceId: [OtherSystemInfo!]! @relationship(type: "OTHER_SYSTEM", direction: OUT, properties: "OtherSystemProperties")

                requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
                requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
                requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
                createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
 
                taskType: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TaskTypeProperties")
                effort: [Effort!]! @relationship(type: "EFFORT", direction: OUT, properties: "EffortProperties")
                usedSpareParts: [Spare!]! @relationship(type: "USEDSPAREOF", direction: OUT, properties: "UsedSparePartsProperties")
                usedResourcesParts: [Resource!]! @relationship(type: "USEDRESOURCESOF", direction: OUT, properties: "UsedResourcesPartsProperties")
                notes: [Note!]! @relationship(type: "NOTE", direction: OUT, properties: "NotesProperties")
                requestedMaterials:  [MaterialRequestTask!]!  @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties") 

                documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "DocumentsProperties")
                images: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "DocumentsProperties")
                
                originatedBy: [TaskGeneral!]!  @relationship(type: "ORIGINIATEDBY", direction: OUT, properties: "OriginatedByProperties")
                originatedByIn: [TaskGeneral!]!  @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties")

                originatedByCheckList: [CheckListValue!]! @relationship(type: "ORIGINIATEDBY", direction: OUT, properties: "OriginatedByProperties")


                requestedspareofSpares: [Spare!]! @relationship(type: "REQUESTEDSPAREOF", direction: OUT, properties: "RequestedspareofProperties") ### REQUESTED SPARES FOR LIST MATERIALS REQUEST SIDE
                requestedResourcesOf: [Resource!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: OUT, properties: "RequestedResourcesOfProperties") ### REQUESTED RESOURCES FOR LIST MATERIALS REQUEST TASK SIDE
                deliveredspareofSpares: [Spare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties") ### DELIVERED SPARES FOR LIST MATERIALS REQUEST SIDE
                deliveredResourcesOf: [Resource!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: OUT, properties: "DeliveredResourcesofProperties") ### DELIVERED RESOURCES FOR LIST MATERIALS REQUEST TASK SIDE
                checklists: [${
                  Neo4jLabelEnum.CHECK_LIST_VALUES
                }!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: OUT, properties: "CheckListValueProperties")

                subSchedule: [${
                  Neo4jLabelEnum.SUB_SCHEDULE
                }!]! @relationship(type:"IS_SCHEDULED_WITH", direction: IN, properties: "CheckListValueProperties")

                subSlaExtendedTime: [SubSlaExtendedTime!]! @relationship(type: "SUB_SLA_EXTENDED_TIME", direction: OUT, properties: "SubSlaExtendedTimeProperties")



                
                selectedState(name:String): Int
		            @cypher(
			          statement: """
			          match (n: Task {isDeleted:false, isCanceled:false})
			         -[r:CURRENT_STATE {isDeleted: false, isCanceled: false }]->(m:State {isDeleted:false, isCanceled:false}) where n.key = this.key and r.endDate is null
			          return distinct(r.selectedState) as selectedState""",columnName: "selectedState"
                )
                
                # selectedStateName: String
                # @cypher(
                #   statement: """
                #   match (n: Task {isDeleted:false, isCanceled:false})
                #   -[r:CURRENT_STATE {isDeleted: false, isCanceled: false }]->(m:State {isDeleted:false, isCanceled:false}) 
                #   where n.key = this.key and r.endDate is null
                #   return distinct(r.selectedStateName) as selectedStateName""",columnName: "selectedStateName"
                # ) 

                     selectedStateName: String
                @cypher(
                  statement: """
                  match (n: Task {isDeleted:false, isCanceled:false})
                  -[r:CURRENT_STATE {isDeleted: false, isCanceled: false,hasDone:true, hasApproved:false }]->(m:State {isDeleted:false, isCanceled:false})-[:NEXT_STATE]->(t:State) 
                  where n.key= this.key and   r.endDate is null and id(t)=r.selectedState
                  return  distinct(t.name) as selectedStateName""",columnName: "selectedStateName"
                ) 
                 finished: Boolean
                 rejected: Boolean

                 call: [Call!]! @relationship(type: "CALLED_BY", direction: IN, properties: "ParentOfPropertiesForCall")
                 otherCall: [Call!]! @relationship(type: "OTHER_CALLED_BY", direction: IN, properties: "ParentOfPropertiesForCall")
                 disputeCall: [Call!]! @relationship(type: "HAS_DISPUTE", direction: OUT, properties: "ParentOfPropertiesForCall")

                 completedBy:UserVirtualWorkSpace! @relationship(type: "COMPLETEDBY", direction: OUT, properties: "CompletedByProperties")
                  completedByGroup:UserGroupVirtualWorkSpace! @relationship(type: "COMPLETEDBYGROUP", direction: OUT, properties: "CompletedByProperties")
                 canceledBy: UserVirtualWorkSpace! @relationship(type: "CANCELEDBY", direction: OUT, properties: "CompletedByProperties")
                 
                 canceledByRequester: Boolean
                  isIdentityCardTask: Boolean
               }


          type SubSlaExtendedTime  @node(labels: ["SubSlaExtendedTime"]) {
            id: Int @unique
            canDelete: Boolean
            canDisplay: Boolean
            createdAt: LocalDateTime
            isActive: Boolean
            isCanceled: Boolean
            isDeleted: Boolean
            key: String
            trId: String
            
            updatedAt: LocalDateTime
            time: String
            deliveredTime: String
            requestedAt: LocalDateTime

            subSla: SubSla! @relationship(type: "SUB_SLA_EXTENDED_TIME", direction: OUT, properties: "SubSlaExtendedTimeProperties")
            requestedGroupBy: UserGroupVirtualWorkSpace! @relationship(type: "REQUESTEDGROUPBY", direction: OUT, properties: "RequestedByProperties")
            requestedUserBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDUSERBY", direction: OUT, properties: "RequestedByProperties")
            task: TaskGeneral! @relationship(type: "SUB_SLA_EXTENDED_TIME", direction: IN, properties: "SubSlaExtendedTimeProperties")
          }

          type Note @node(labels: ["Note"]) {
            id: Int @unique
            canDelete: Boolean
            canDisplay: Boolean
            createdAt: LocalDateTime
            createdDate: LocalDateTime
            isActive: Boolean
            isCanceled: Boolean
            isDeleted: Boolean
            key: String
            note: String
            noteDate: LocalDateTime
            trId: String
            updatedAt: LocalDateTime
            updatedDate: LocalDateTime
            owner: [UserVirtualWorkSpace!]! @relationship(type: "NOTE_OF", direction: OUT, properties: "NoteOwnerProperties")
            deletedBy: [UserVirtualWorkSpace!]! @relationship(type: "DELETED_BY", direction: OUT, properties: "DeletedByProperties")
            hasStateChange: [WorkSpaceWorkFlowState!]! @relationship(type: "HAS_STATE_CHANGE", direction: IN, properties: "NoteHasStateProperties")
          }
 
          

 
 
  type TaskTypeTr @node(labels: ["TaskType_tr"]) {
    id: Int @unique
    labels: [String]
    canCopied: Boolean
    canDelete: Boolean
    key: String
    name: String
    isActive: Boolean
    isDeleted: Boolean
    isCanceled: Boolean
    isRoot: Boolean
    language: String
    realm: String
    childs:  [TaskType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
   }
 
   type TaskTypeEn @node(labels: ["TaskType_en"]) {
    id: Int @unique
    labels: [String]
    canCopied: Boolean
    canDelete: Boolean
    key: String
    name: String
    isActive: Boolean
    isDeleted: Boolean
    isCanceled: Boolean
    isRoot: Boolean
    language: String
    realm: String
    childs:  [TaskType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
   }
 
 
   type ${Neo4jLabelEnum.TASK_TYPE} {
    id: Int @unique
    labels: [String]
    code: String
    name: String
    language: String
    canDelete:  Boolean
    canDisplay: Boolean
    createdAt: LocalDateTime
    createdAtDate: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    key : String
    owner:  String
    trId: String
    type: String
    updatedAt: LocalDateTime
    updatedAtDate : String
    taskTypeDependedOnMainWorkFlow: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "TaskTypeDependedOnMainWorkFlowRelationProperties")
    workFlowsWorkflowTaskType: [WorkSpaceWorkFlow!]! @relationship(type: "WORKFLOW_TASK_TYPE", direction: IN, properties: "TTWorkflowTaskTypeProperties")
    childs:  [TaskTypeProperty!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
    
    parentOfTr:  [TaskTypeTr!]!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfEn:  [TaskTypeEn!]!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 
    trustedTemplatedBy(realm: String!): [Int]
    @cypher(
      statement: """
         match (n: TaskType {isDeleted:false, isCanceled:false, code: this.code})
             <-[:PARENT_OF*]
             -(k {isDeleted:false, isCanceled:false, realm: $realm})
             return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
    )
   }
 
   type ${Neo4jLabelEnum.TASK_TYPE_PROPERTY} {
    id: Int @unique
    labels: [String]
    canDelete: Boolean  
    canDisplay: Boolean
    createdAt: LocalDateTime
    createdAtDate: String
    foreignUrl: String  
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    kafkaEvent: String  
    key: String
    language: String
    multiLabel: Boolean
    name: String
    owner: String
    trId: String  
    type: String  
    uniqueRel: Boolean
    updatedAt: LocalDateTime
    updatedAtDate: String
    urlType: String
    variableName: String
    nodePropArray: [String]
    relNodeLabel:String
    relParentNodeLabel:String
    relatedNode:[String]
    parent: [TaskType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}
type ExceptedTimeRemainingDurationStatFlag {
  expectedSubSlaEndTime: LocalDateTime
  remainingRealTime: Float
  isPassiveTime: Boolean
  remainingTotalTime: Float
  
}
type ${Neo4jLabelEnum.MAINTENANCE_TASK}  @node(labels: ["${Neo4jLabelEnum.MAINTENANCE}", "Task"])  ${
  process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'
}  {
            ######################################### default props and relations ###################################
              id: Int @unique
              labels: [String]
              owner: String
              key: String!
              isActive: Boolean!
              isDeleted: Boolean  isCanceled: Boolean!
              canDisplay: Boolean!
              canDelete: Boolean!
              createdAt: LocalDateTime!
              updatedAt: LocalDateTime!
              createdAtDate: String!
              updatedAtDate: String!
              trId: String!
        
              parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
              name:String!
              description:String
              tag: [String]
              #originiatedBy: [FaultTask!]!  @relationship(type: "ORIGINATED_BY", direction: IN, properties: "OriginatedByProperties")
              templatedBy: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TemplatedByProperties")
              workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
        
              workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
              workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")
        
              sla: [Sla!]! @relationship(type: "${
                RelationName.SLA_TASK
              }", direction: IN, properties: "SlaTaskProperties")
              subSla: [SubSla!]! @relationship(type: "${
                RelationName.SUB_SLA_TASK
              }", direction: IN, properties: "SubSlaTaskProperties")
  
              createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
               finished: Boolean
               rejected: Boolean


              #priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
              #requestType: [RequestType!]! @relationship(type: "REQUESTTYPPE", direction: OUT, properties: "RequestTypeProperties")
              #woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
  
              #requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
              #requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
              #requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
             }


      type OutSourceTask  @node(labels: ["Task"])   {
      
        id: Int @unique
                key:String
                labels: [String]
  
                outSourceTaskId: String

                taskNo: Float
                taskCode: String
                
                isActive: Boolean!
                isDeleted: Boolean  isCanceled: Boolean!
                name: String
                description: String
                appointmentDate: LocalDateTime
                createdAt: LocalDateTime!
                updatedAt:LocalDateTime
                timeZone: String!
                
                sla: [Sla!]! @relationship(type: "${
                  RelationName.SLA_TASK
                }", direction: IN, properties: "SlaTaskProperties")
                subSla: [SubSla!]! @relationship(type: "${
                  RelationName.SUB_SLA_TASK
                }", direction: IN, properties: "SubSlaTaskProperties")
                subSlaOut: [SubSla!]! @relationship(type: "${
                  RelationName.SUB_SLA_TASK_OUT
    }", direction: OUT, properties: "SubSlaTaskOutProperties")



                workSpaceDependedOn: [WorkSpaceWorkFlow!]! @relationship(type: "DEPENDED_ON", direction: OUT, properties: "DependedOnProperties")
 
                workSpaceCurrrentState: [WorkSpaceWorkFlowState!]! @relationship(type: "CURRENT_STATE", direction: OUT, properties: "CurrentStateProperties")
                workSpaceDefaultState: [WorkSpaceWorkFlowState!]! @relationship(type: "DEFAULT_STATE", direction: OUT, properties: "DefaultStateProperties")

                parentWorkSpace: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                workSpace: [WorkSpace!]! @relationship(type: "WORKSPACE_OF", direction: IN, properties: "ParentOfProperties")

                #28Eyl2024
                project: [Project!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                folder: [Folder!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
                
 
                priority: [Priority!]! @relationship(type: "PRIORITY", direction: OUT, properties: "PriorityProperties")
                requestType: [RequestType!]! @relationship(type: "REQUESTTYPE", direction: OUT, properties: "RequestTypeProperties")
                woCategory: [WoCategory!]! @relationship(type: "WOCATEGORY", direction: OUT, properties: "WoCategoryProperties")
                rootCause: [RootCause!]! @relationship(type: "ROOTCAUSE", direction: OUT, properties: "RootCauseProperties")

                issueRequestType: [IssueRequestType!]! @relationship(type: "ISSUEREQUESTTYPE", direction: OUT, properties: "PriorityProperties")
                additionalSupportRequestType: [AdditionalSupportRequestType!]! @relationship(type: "ADDITIONALSUPPORTREQUESTTYPE", direction: OUT, properties: "PriorityProperties")
 
                requestedBy: UserVirtualWorkSpace! @relationship(type: "REQUESTEDBY", direction: OUT, properties: "RequestedByProperties")
                requestedComponents: [ComponentVirtualTask!]! @relationship(type: "REQUESTEDCOMPONENTS", direction: OUT, properties: "RequestedComponentsProperties")
                requestedSpaces: [FacilityStructureVirtualTask!]! @relationship(type: "REQUESTEDSPACES", direction: OUT, properties: "RequestedSpacesProperties")
                createdBy: UserVirtualWorkSpace! @relationship(type: "CREATEDBY", direction: OUT, properties: "CreatedByProperties")
 
                taskType: [TaskType!]! @relationship(type: "TEMPLATEDBY", direction: OUT, properties: "TaskTypeProperties")
                effort: [Effort!]! @relationship(type: "EFFORT", direction: OUT, properties: "EffortProperties")
                usedSpareParts: [Spare!]! @relationship(type: "USEDSPAREOF", direction: OUT, properties: "UsedSparePartsProperties")
                usedResourcesParts: [Resource!]! @relationship(type: "USEDRESOURCESOF", direction: OUT, properties: "UsedResourcesPartsProperties")
                notes: [Note!]! @relationship(type: "NOTE", direction: OUT, properties: "NotesProperties")
                requestedMaterials:  [MaterialRequestTask!]!  @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties") 

                documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "DocumentsProperties")
                
                originatedBy: [OutSourceTask!]!  @relationship(type: "ORIGINIATEDBY", direction: OUT, properties: "OriginatedByProperties")
                originatedByIn: [OutSourceTask!]!  @relationship(type: "ORIGINIATEDBY", direction: IN, properties: "OriginatedByProperties")

                originatedByCheckList: [CheckListValue!]! @relationship(type: "ORIGINIATEDBY", direction: OUT, properties: "OriginatedByProperties")


                requestedspareofSpares: [Spare!]! @relationship(type: "REQUESTEDSPAREOF", direction: OUT, properties: "RequestedspareofProperties") ### REQUESTED SPARES FOR LIST MATERIALS REQUEST SIDE
                requestedResourcesOf: [Resource!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: OUT, properties: "RequestedResourcesOfProperties") ### REQUESTED RESOURCES FOR LIST MATERIALS REQUEST TASK SIDE
                deliveredspareofSpares: [Spare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties") ### DELIVERED SPARES FOR LIST MATERIALS REQUEST SIDE
                deliveredResourcesOf: [Resource!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: OUT, properties: "DeliveredResourcesofProperties") ### DELIVERED RESOURCES FOR LIST MATERIALS REQUEST TASK SIDE
                checklists: [${
                  Neo4jLabelEnum.CHECK_LIST_VALUES
                }!]! @relationship(type: "HAS_CHECKED_CHECKLIST", direction: OUT, properties: "CheckListValueProperties")

                subSchedule: [${
                  Neo4jLabelEnum.SUB_SCHEDULE
                }!]! @relationship(type:"IS_SCHEDULED_WITH", direction: IN, properties: "CheckListValueProperties")

                 finished: Boolean
                 rejected: Boolean
}


#################################  Call Module type ///////////////////////////////////////


        #   type Call @node(labels: ["Call"]) {
        #     id: Int
        #     uid: ID @id
        #     createdAt: LocalDateTime
          
        #     description: String!
        #     requestType: JSON!
        #     requestTypeParsed: JSON @customResolver(requires: "requestType")    spaceTo: String
        #     spaceFrom: String!
        #     component: String!
        #     componentParsed: JSON @customResolver(requires: "component")
        #     connectionNumber: String
        #     appointmentDate: LocalDateTime
        #     patientFullName: String
        #     patientProtocolNumber: String
        #     viewingDate: LocalDateTime
        #     viewingPlaningDate: LocalDateTime


        #     # callCode:String
        #     # voiceRecordId:String
        #     # IVRDigits:String
        #     # DNIS:String
        #     # ANI:String
        #     # resultCode:ResultCode
        #     # status:CallStatus
        #     # direction:CallDirection
        #     # channel:Channel

        
        #     isActive: Boolean
        #     isCanceled: Boolean
        #     isDeleted: Boolean
            
        #     key: String
        #     trId: String
        #     updatedAt: LocalDateTime
        # }
##################################################################################



`;

export default TaskModuleSchema;

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

import * as dotenv from 'dotenv';
import { RelationName } from 'src/common/const/relation.name.enum';
dotenv.config();

export const SlaModuleSchema = `#graphql


interface SubSlaExtendedTimeProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface HasProperties @relationshipProperties {
  id:Int
	isDeleted: Boolean  isCanceled: Boolean!
	workSpaceId: Int
 }
 interface CalendarOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface SubSlaApproverProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  createdDate: LocalDateTime
  deletedDate: LocalDateTime
  deleteType: String
}
interface StartStateProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface EndStateProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface CreatedByProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}

interface BlockSlaProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}
interface SlaTaskProperties @relationshipProperties {
  id:Int
	isDeleted: Boolean  isCanceled: Boolean!
	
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

}

interface ExtendTimeRequestProperties  @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}



type ${Neo4jLabelEnum.SLA} ${process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'} { 
  ######################################### default props and relations ###################################
	  id: Int @unique
	  labels: [String]
    owner: String
    key: String
    isActive: Boolean!
    isDeleted: Boolean  isCanceled: Boolean!
    canDisplay: Boolean!
    canDelete: Boolean!
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
    trId: String!
    createdBy:[UserVirtualWorkSpace!]!  @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties") 
    
    parentOfWorkFlow: [WorkSpaceWorkFlow!]! @relationship(type: "HAS", direction: IN, properties: "HasProperties")
    
    subSla: [SubSla!]!  @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
    blockStates: [WorkSpaceWorkFlowState!]! @relationship(type: "BLOCK_SLA", direction: OUT, properties: "BlockSlaProperties") 
  ####################################### props and relations from task type tree ########################################
    name:String
    description:String
    tag: [String]
    parentOfSla: [SlaMain!]!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    faultTasks: [FaultTask!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")
    materialRequestTasks: [MaterialRequestTask!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")
    issueTasks: [IssueTask!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")
    supportTasks: [SupportTask!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")
    maintenanceTasks: [MaintenanceTask!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")
    taskGenerals: [TaskGeneral!]!  @relationship(type: "${
      RelationName.SLA_TASK
    }", direction: OUT, properties: "SlaTaskProperties")

    slaType:[SLAType!]!  @relationship(type: "SLA_TYPE", direction: OUT, properties: "ParentOfProperties") 
    categoryProtocolCode:String
    performanceParameter: String
    performanceParameterDescription: String
    service: [IssueRequestType!]! @relationship(type: "SERVICE", direction: OUT, properties: "ParentOfProperties")
    importanceLevel: [SLAImportanceLevel!]! @relationship(type: "IMPORTANCE_LEVEL", direction: OUT, properties: "ParentOfProperties")
    hysClass: [SLAHYSClass!]! @relationship(type: "HYS_CLASS", direction: OUT, properties: "ParentOfProperties")
    hdsClass: [SLAHDSClass!]! @relationship(type: "HDS_CLASS", direction: OUT, properties: "ParentOfProperties")
    heClass: [SLAHEClass!]! @relationship(type: "HE_CLASS", direction: OUT, properties: "ParentOfProperties")
    areaClass: [AreaClass!]! @relationship(type: "AREA_CLASS", direction: OUT, properties: "ParentOfProperties")
    keClass: [SLAKEClass!]! @relationship(type: "KE_CLASS", direction: OUT, properties: "ParentOfProperties")
    kysClass: [SLAKYSClass!]! @relationship(type: "KYS_CLASS", direction: OUT, properties: "ParentOfProperties")
    kdsClass: [SLAKDSClass!]! @relationship(type: "KDS_CLASS", direction: OUT, properties: "ParentOfProperties")
    performanceParameterTitle: String

    penalty: [Penalty!]! @relationship(type: "PENALTY_CLASSES", direction: OUT, properties: "ParentOfProperties")
    penaltyIssueRequestType: [IssueRequestType!]! @relationship(type: "PENALTY_CLASSES", direction: OUT, properties: "ParentOfProperties")

    penaltyEquation: [${Neo4jLabelEnum.SLA_PENALTY_EQUATION}!]! @relationship(type: "SLA_EQUATION", direction: OUT, properties: "ParentOfProperties")
    BIZA: String
    m2: Float
  }

   type ${Neo4jLabelEnum.SUB_SLA} ${process.env.NODE_ENV === 'development' ? '' : '@mutation(operations: [])'} { 
  
    id: Int @unique
	  labels: [String]
    owner: String
    key: String
    isActive: Boolean 
    isDeleted: Boolean  isCanceled: Boolean!
    canDisplay: Boolean!
    canDelete: Boolean!
    createdAt: LocalDateTime!
    updatedAt: LocalDateTime!
    trId: String
    createdBy:[UserVirtualWorkSpace!]!  @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties") 
    parentOfSla: [Sla!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    calendarOfSubSla: [SlaCalendar!]! @relationship(type: "CALENDAR_OF", direction: OUT, properties: "CalendarOfProperties")

    orderNo: Int
  ####################################### props and relations from task type tree ########################################
    name:String
    description:String
    tag: [String]
    startState: [WorkSpaceWorkFlowState!]! @relationship(type: "START_STATE", direction: OUT, properties: "StartStateProperties")
    endState:   [WorkSpaceWorkFlowState!]! @relationship(type: "END_STATE", direction: OUT, properties: "EndStateProperties")
    time: String
    canExtendTime: Boolean

    hasEscalation: Boolean
    escalationTime: String


    subSlaApprover: [UserGroupVirtualWorkSpace!]! @relationship(type: "SUB_SLA_APPROVER", direction: OUT, properties: "SubSlaApproverProperties")

    faultTasks: [FaultTask!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")
    materialRequestTasks: [MaterialRequestTask!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")
    issueTasks: [IssueTask!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")
    supportTasks: [SupportTask!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")
    maintenanceTasks: [MaintenanceTask!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")
    taskGenerals: [TaskGeneral!]!  @relationship(type: "${
      RelationName.SUB_SLA_TASK
    }", direction: OUT, properties: "SubSlaTaskProperties")

    slaExtendedTimeApproveTasks: [SlaExtendedTimeApproveTask!]! @relationship(type: "${
      RelationName.EXTEND_TIME_REQUEST
    }", direction: OUT, properties: "ExtendTimeRequestProperties")

    subSlaExtendedTime: [SubSlaExtendedTime!]! @relationship(type: "SUB_SLA_EXTENDED_TIME", direction: IN, properties: "SubSlaExtendedTimeProperties")
    subSlaType: String
  }

  type PenaltyParametersMain @mutation(operations: []) {
          canDelete: Boolean
          isDeleted: Boolean
          isCanceled: Boolean
          isActive: Boolean
          name: String
          tanent: String
          realm: String
          key: String
          parentRoot: WorkOrderRoot! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  }
  
  type  SLAPenaltyEquationMain @mutation(operations: []) {
          canDelete: Boolean
          isDeleted: Boolean
          isCanceled: Boolean
          isActive: Boolean
          name: String
          tanent: String
          realm: String
          key: String
          parentRoot: WorkOrderRoot! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  }

  type PenaltyParameters  @node(labels: ["PenaltyParameters"]) @mutation(operations: []) {
    
	  id: Int @unique
	  createdAt: LocalDateTime
	  updatedAt: LocalDateTime
    key: String!
    canDelete: Boolean
    isDeleted: Boolean
    isCanceled: Boolean
    isActive: Boolean
    usageService: String
    serviceHDK: String
    biza: String
    tanent: String
    parent: PenaltyParametersMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  }

  type SLAPenaltyEquation  @node(labels: ["PenaltyEq"]) {
    id: Int @unique
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
    name: String
    equation: String
    isDeleted: Boolean
    isCanceled: Boolean
    isActive: Boolean
    minMaxMap: String # JSON string, you need to parse it in your application
    tanent: String
    parent: SLAPenaltyEquationMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    sla: [${Neo4jLabelEnum.SLA}!]! @relationship(type: "SLA_EQUATION", direction: IN, properties: "ParentOfProperties")

    formulaType: String
  }
`
export default SlaModuleSchema;

//import commonProps from '../../common/types/common.type.definition';
export const CallModuleSchema = `#graphql
scalar JSON

interface ParentOfPropertiesForCall @relationshipProperties {
  isRepeatedly: Boolean
  isDeleted: Boolean  
  isCanceled: Boolean
  createdAt:LocalDateTime
  id:Int
}

type Call @node(labels: ["Call"]) {
    id: Int @unique
    uid: ID @id @unique
    createdAt: LocalDateTime
    no: Float
    code: String
    requestedBy: [UserVirtualWorkSpace!]! @relationship(type: "CALL_REQUESTED_BY", direction: OUT, properties: "RequestedByProperties")
    description: String
    issueRequestType: [IssueRequestType!]! @relationship(type: "CALL_ISSUEREQUESTTYPE", direction: OUT, properties: "PriorityProperties")    
    requestedSpaceTo: [FacilityStructureVirtualTask!]! @relationship(type: "CALL_REQUESTEDSPACE_TO", direction: OUT, properties: "RequestedSpacesProperties")
    requestedSpaceFrom: [FacilityStructureVirtualTask!]! @relationship(type: "CALL_REQUESTEDSPACE_FROM", direction: OUT, properties: "RequestedSpacesProperties")
    requestedComponent: [ComponentVirtualTask!]! @relationship(type: "CALL_REQUESTEDCOMPONENT", direction: OUT, properties: "RequestedComponentsProperties")
    contactNumber: String
    appointmentDate: LocalDateTime
    patientFullName: String
    patientProtocolNumber: String
    viewingDate: LocalDateTime
    viewingPlaningDate: LocalDateTime
    callCode: String
    voiceRecordId: String
    IVRDigits: String
    DNIS: String
    ANI: String
    resultCode: String
    status: String
    direction: String
    channel: String
    createdBy: [UserVirtualWorkSpace!]! @relationship(type: "CALL_CREATED_BY", direction: OUT, properties: "RequestedByProperties")
    assignee: [UserVirtualWorkSpace!]! @relationship(type: "CALL_ASSIGNED_TO", direction: OUT, properties: "RequestedByProperties")
    isActive: Boolean
    isCanceled: Boolean
    isDeleted: Boolean
    key: String
    trId: String
    updatedAt: LocalDateTime
    task: [TaskGeneral!]! @relationship(type: "CALLED_BY", direction: OUT, properties: "ParentOfPropertiesForCall")
    hasAssignedToUser: Boolean
    documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "DocumentsProperties")
    workSpace: [WorkSpace!]! @relationship(type: "WORKSPACE_OF", direction: IN, properties: "ParentOfProperties")
    slaType: String
    disputeTask: [TaskGeneral!]! @relationship(type: "HAS_DISPUTE", direction: IN, properties: "ParentOfPropertiesForCall")
    appointmentTask: [AppointmentTask!]! @relationship(type: "HAS_APPOINTMENT_TASK", direction: OUT, properties: "ParentOfPropertiesForCall")
    appointmentTaskAction: [AppointmentTask!]! @relationship(type: "HAS_APPOINTMENT_ACTION", direction: OUT, properties: "ParentOfPropertiesForCall")
    appointmentHistory: [AppointmentHistory!]! @relationship(type: "TRIGGERED_HISTORY", direction: OUT, properties: "ParentOfPropertiesForCall")
}

type CallSequence @node(labels: ["CallSequence"]) @mutation(operations: [UPDATE]) {
  id: Int @unique
  callSequence(realm: String!, key: String!): [Float]
  @cypher(
           statement: """
             MATCH (s:CallSequence {key:$key,realm:$realm})
             CALL apoc.atomic.add(s,'value',1,10)
             YIELD newValue as seq
             RETURN seq """,columnName: "seq"
    )
} 

type AppointmentTask @node(labels: ["AppointmentTask"]) {
    id: Int @unique
    uid: ID @id @unique
    createdAt: LocalDateTime
    taskCode: String
    requestedBy: String
    description: String
    issueRequestType: String  
    requestedSpaceTo: String
    requestedSpaceFrom: String
    requestedComponent: String
    appointmentDate: LocalDateTime
    slaTime: String
    categoryProtocolCode: String
    performanceParameter: String
    timeZone: String
    isActive: Boolean
    isCanceled: Boolean
    isDeleted: Boolean
    key: String
    trId: String
    updatedAt: LocalDateTime
    call: [Call!]! @relationship(type: "HAS_APPOINTMENT_TASK", direction: IN, properties: "ParentOfPropertiesForCall")
    callAction: [Call!]! @relationship(type: "HAS_APPOINTMENT_ACTION", direction: IN, properties: "ParentOfPropertiesForCall")
    jobId: String
    appointmentHistory: [AppointmentHistory!]! @relationship(type: "HAS_APPOINTMENT_HISTORY", direction: OUT, properties: "ParentOfPropertiesForCall")
    topRequestType: [IssueRequestType!]! @relationship(type: "TOP_PARENT_OF", direction: OUT, properties: "ParentOfPropertiesForCall")
}

type AppointmentHistory @node(labels: ["AppointmentHistory"]) {
    id: Int @unique
    uid: ID @id @unique
    createdAt: LocalDateTime
    taskCode: String
    callCode: String
    requestedBy: String
    createdBy: String
    appointmentDate: LocalDateTime
    isActive: Boolean
    isCanceled: Boolean
    isDeleted: Boolean
    key: String
    trId: String
    updatedAt: LocalDateTime
    jobId: String
    processType: String
    processSource: String
    lastProcess: Boolean
    appointmentTask: [AppointmentTask!]! @relationship(type: "HAS_APPOINTMENT_HISTORY", direction: IN, properties: "ParentOfPropertiesForCall")
    call: [Call!]! @relationship(type: "TRIGGERED_HISTORY", direction: IN, properties: "ParentOfPropertiesForCall")
}


`;

export default CallModuleSchema;
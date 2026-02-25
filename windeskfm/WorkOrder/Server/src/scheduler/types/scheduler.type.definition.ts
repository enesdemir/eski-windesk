import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const scheduleModuleSchema = `#graphql

interface IsScheduledWithProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
  isDone: Boolean!
  dateTime: LocalDateTime!
  status: String
}

interface ParentOfProperties @relationshipProperties {
  isDeleted: Boolean  isCanceled: Boolean!
  id:Int
}


type ${Neo4jLabelEnum.SCHEDULE} {
	id: Int @unique
	isDeleted: Boolean  isCanceled: Boolean!
	targetId: Int!
	name: String
	trId: String
	targetLabels: [String]
	schedulerHandlerKey: String!
	oneTimeOccurrenceDateTime: LocalDateTime
	planStartDate: DateTime
	planEndDate: DateTime
	startDate: DateTime
	endDate: DateTime
	recurrenceType: String
	Status: [${Neo4jLabelEnum.SCHEDULER_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
	labels: [String!]!
	plan: [${Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	supportPreview: [${Neo4jLabelEnum.SUPPORT_PREVIEW}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	supportPlan: [${Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	parentSchedule: [${Neo4jLabelEnum.SCHEDULE}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	subSchedule: [${Neo4jLabelEnum.SUB_SCHEDULE}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	CheckList: [${Neo4jLabelEnum.CHECKLIST}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	dailyOccurrenceTime: String
	timeString: String
}

type ${Neo4jLabelEnum.SUB_SCHEDULE} {
	id: Int @unique
	isDeleted: Boolean  isCanceled: Boolean!
	targetId: Int
	name: String
	trId: String
	targetLabels: [String]
	schedulerHandlerKey: String!
	oneTimeOccurrenceDateTime: LocalDateTime
	planStartDate: DateTime
	planEndDate: DateTime
	startDate: DateTime
	endDate: DateTime
	Status: [${Neo4jLabelEnum.SCHEDULER_STATUS}!]! @relationship(type: "HAS_STATUS", direction: OUT, properties: "ParentOfProperties")
	labels: [String]
	plan: [${Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	supportPreview: [${Neo4jLabelEnum.SUPPORT_PREVIEW}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	supportPlan: [${Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN}!]! @relationship(type: "IS_SCHEDULED_WITH", direction: IN, properties: "IsScheduledWithProperties")
	parentSchedule: [${Neo4jLabelEnum.SCHEDULE}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	CheckList: [${Neo4jLabelEnum.CHECKLIST}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.SCHEDULER_STATUS_MAIN} {
	id: Int @unique
	name: String
	realm: String
	Statuses: [${Neo4jLabelEnum.SCHEDULER_STATUS}!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type ${Neo4jLabelEnum.SCHEDULER_STATUS} {
	id: Int @unique
	name: String
	StatusesParent: [${Neo4jLabelEnum.SCHEDULER_STATUS_MAIN}!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}
`;

export default scheduleModuleSchema;

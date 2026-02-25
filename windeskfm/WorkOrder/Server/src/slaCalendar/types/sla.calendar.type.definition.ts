import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const SlaCalendarModuleSchema = `#graphql

interface ParentOfPropertiess @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
type ${Neo4jLabelEnum.SLA_CALENDAR} @mutation(operations: []) { 
  ######################################### default props and relations ###################################
	  id: Int @unique

    key: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    canDisplay: Boolean
    canDelete: Boolean
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
    name:String
    description:String
    tag: [String!]
    childOfSlaCalendarMain: [SlaCalendarMain!]!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfPropertiess")
    parentOfDay: [Day!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfPropertiess")
   }

   type ${Neo4jLabelEnum.SLA_CALENDAR_MAIN} @mutation(operations: []) { 
  ######################################### default props and relations ###################################
	  id: Int @unique
	  labels: [String]
    owner: String
    key: String
    realm: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    canDisplay: Boolean
    canDelete: Boolean
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
    trId: String
    name:String
    description:String
    tag: [String!]
    parentOfSlaCalendar: [SlaCalendar!]!  @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfPropertiess")
   }

   type ${Neo4jLabelEnum.WEEKDAY_MAIN} @mutation(operations: []){
    id : Int @unique
    canDelete: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    name: String
    code: String
    realm: String
    canCopied: Boolean
    isRoot: Boolean
    isActive: Boolean
    default: Boolean
    parentOfWeekday_en: [WeekdayMain_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfPropertiess")

   }

    type ${Neo4jLabelEnum.WEEKDAY_EN} @mutation(operations: []){
    id : Int @unique
    canDelete: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    name: String
    code: String
    realm: String
    canCopied: Boolean
    isRoot: Boolean
    isActive: Boolean
    default: Boolean
    childOfWeekdayMain: [WeekdayMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfPropertiess")
    parentOfDay: [Day!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfPropertiess")

   }
   
   type ${Neo4jLabelEnum.DAY} @mutation(operations: []){
    id : Int @unique
    canCopied: Boolean
    canDelete: Boolean
    code: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
    name: String
    childOfWeekday: [WeekdayMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfPropertiess")
    childOfSlaCalendar: [SlaCalendar!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfPropertiess")
    parentOfWorkingHour: [WorkingHours!]! @relationship(type: "DAY_OF", direction: OUT, properties: "ParentOfPropertiess")

   }

   type ${Neo4jLabelEnum.WORKING_HOURS} @mutation(operations: []) {
    startTime: LocalDateTime
    endTime: LocalDateTime
    childOfDay: [Day!]! @relationship(type: "DAY_OF", direction: IN, properties: "ParentOfPropertiess")
    id : Int @unique
    updatedAt: LocalDateTime
    isDeleted: Boolean  isCanceled: Boolean
    isAllDay: Boolean
    startEndTime: JSON @customResolver(requires: "startTime endTime")
   }



 `;

export default SlaCalendarModuleSchema;

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const InfraModuleSchema = `#graphql


type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}


type Root {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	createdBy: String!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeType: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

type Infra {
	id: Int
	labels: [String]
	canDelete: Boolean!
	isDeleted: Boolean!
	name: String!
	parentOfClassifications: [Classification!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfSystemConfigs: [System_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfTypes: [TypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfWareHouses: [WareHouseMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type System_Config {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	createdBy: String
	description: String
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	parentOfCalendars: [CalendarsMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfJointSpaceConfigs: [JointSpace_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfLanguageConfigs: [Language_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfTimeZones: [TimeZonesMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfZoneConfigs: [Zone_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	tag: [String]
	updatedAt: DateTime
}


type Language_Config {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	nodesCanDelete: Boolean!
	realm: String!
	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type JointSpace_Config {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	nodesCanDelete: Boolean!
	realm: String!
	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}


type TimeZone {
	id: Int
	labels: [String]
	calendarsCalendartimezoneis: [Calendar!]! @relationship(type: "CALENDARTIMEZONEIS", direction: IN)
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	default: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
	offSet: String!
	timeZone: String!
	timeZonesParentOf: [TimeZonesMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type TimeZonesMain @node(labels: ["TimeZones"]) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	nodesCanDelete: Boolean!
	parentOfTimeZones: [TimeZone!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type Calendar {
	id: Int
	labels: [String]
	calendarsParentOf: [CalendarsMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	calendartimezoneisTimeZones: [TimeZone!]! @relationship(type: "CALENDARTIMEZONEIS", direction: OUT)
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	default: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
	offDays: String!
}

type CalendarsMain @node(labels: ["Calendars"]) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	nodesCanDelete: Boolean!
	parentOfCalendars: [Calendar!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

`
export default InfraModuleSchema;

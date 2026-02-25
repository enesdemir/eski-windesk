import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const JointSpaceModuleSchema = `#graphql

type JointSpacesMain  @node(labels: ["JointSpaces"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeType: String!
}

type JointSpace {
	id: Int
	labels: [String]
	architecturalCode: String!
	architecturalName: String!
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	grossArea: [String]!
	isActive: Boolean!
	isDeleted: Boolean!
	jointEndDate: String!
	jointSpaceTitle: String!
	jointStartDate: String!
	key: String!
	name: String!
	netArea: [String]!
	nodeKeys: [String]
	nodeType: String!
	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
	roomTag: [String]!
	tag: [String]!
	updatedAt: DateTime
	usableHeight: [String]!
	usageBySpaceUsageTypes: [SpaceUsageType!]! @relationship(type: "USAGE_BY", direction: OUT, properties: "UsageByProperties")
}

interface UsageByProperties @relationshipProperties {
	isDeleted: Boolean!
}

`
export default JointSpaceModuleSchema;

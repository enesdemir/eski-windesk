import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const ZoneModuleSchema = `#graphql

type Zone {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	category: String
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	documents: String
	images: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeKeys: [String]
	nodeType: String!
	spaceNames: String!
	tag: [String]!
	updatedAt: DateTime
}

type Zone_Config {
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

type ZonesMain @node(labels: ["Zones"]) {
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


 `;

export default ZoneModuleSchema;

import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import GraphQLJSON from 'graphql-type-json';

export const WarehouseModuleSchema = `#graphql

scalar JSON

type WareHouse {
	id: Int
	labels: [String] 
	area: Float!
	authorizedGroupId: [String]!
	autorizedGroupApplicationGroups: [ApplicationGroup!]! @relationship(type: "AUTORIZED_GROUP", direction: OUT, properties: "AutorizedGroupProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	createdBy: String!
	deliveredspareofSpares: [FacilitySpare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties")
	deliveredResourcesOf: [FacilityResource!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: OUT, properties: "DeliveredspareofProperties")
	description: String!
	endHour: String!
	fifoLifo: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	startHour: String!
	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	storedInResources: [FacilityResource!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	tag: [String]!
	locationType: [String]
	type: String!
	updatedAt: DateTime
	volume: Float!
	wareHouseCode: String!
	IsABuilding: [Building!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
	IsABlock: [Block!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
	IsASpace: [Space!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
	IsAFloor: [Floor!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
	IsAJointSpace: [JointSpace!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
	Images: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
	Documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
	Location: JSON @cypher(statement: """match (this)-[:IS_A]-(m) RETURN m""", columnName: "m")
}

type WareHouseMain {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	createdBy: String
	description: String
	parentOfWareHouses: [WareHouse!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

type FacilityUser @node(labels: ["Virtual","User"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	trId: String!
	type: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyField: String!
	wareHousesHasVirtualRelation: [WareHouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	wareHousesWarehouseOfficer: [WareHouse!]! @relationship(type: "WAREHOUSE_OFFICER", direction: IN, properties: "WarehouseOfficerProperties")
}


interface StoredInProperties @relationshipProperties {
	amount: Float!
	reserved: Float
	isDeleted: Boolean!
	trId: String
	updatedAt: DateTime
}


interface IsAProperties @relationshipProperties {
	isDeleted: Boolean!
}


interface AutorizedGroupProperties @relationshipProperties {
	isDeleted: Boolean!
}
interface DeliveredspareofProperties @relationshipProperties {
	hasApproved: Boolean!
	isDeleted: Boolean!
	requestedUserId: String!
	taskId: Float!
	reserved: Float!
	delivered: Float!
}

type ApplicationGroup @node(labels: ["Virtual","ApplicationGroup"]) {
	canDelete: Boolean!
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	referenceId: String!
	referenceLabel: [String]!
	updatedAt: DateTime
	url: String!
	urlType: String!
	wareHousesAutorizedGroup: [WareHouse!]! @relationship(type: "AUTORIZED_GROUP", direction: IN, properties: "AutorizedGroupProperties")
}


type FacilityResource @node(labels: ["Virtual","Resource"]) {
	id: Int
	labels: [String]
	blocksHasVirtualRelation: [Block!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	blocksStoredIn: [Block!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
	buildingsHasVirtualRelation: [Building!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	buildingsStoredIn: [Building!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
	canDelete: Boolean!
	canDisplay: Boolean
	category: String
	className: String
	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	contactsSupplierOf: [Contact!]! @relationship(type: "SUPPLIER_OF", direction: IN, properties: "SupplierOfProperties")
	count: Float
	createdAt: DateTime!
	creatorId: String
	deletorId: String
	description: String
	externalNode: Boolean
	floorsHasVirtualRelation: [Floor!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	floorsStoredIn: [Floor!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
	isActive: Boolean
	isDeleted: Boolean!
	key: String!
	measurementUnit: String
	name: String!
	partNumber: String
	referenceId: String!
	referenceLabel: [String]!
	setNumber: String
	spacesHasVirtualRelation: [Space!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	spacesStoredIn: [Space!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
	structureName: String
	supplier: String
	tag: String
	tagNumber: String
	trId: String!
	type: Float
	updatedAt: DateTime
	url: String
	urlType: String
	virtualNodeLabels: [String]
	virtualPropertyFieldForTargetDatabase: String
	wareHousesHasVirtualRelation: [WareHouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	wareHousesStoredIn: [WareHouse!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
	resourceOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
}


interface WarehouseOfficerProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

 `;

export default WarehouseModuleSchema;

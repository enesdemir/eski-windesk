export const InventoryModuleSchema = `#graphql

	type HasVirtualRelationProperties @relationshipProperties {
		isDeleted: Boolean!
	}

	type ResourceInventoriesStoredInRelationship @relationshipProperties {
		isDeleted: Boolean!
		updatedAt: DateTime
		amount: Float
	}
	type SpareInventoriesStoredInRelationship @relationshipProperties {
		isDeleted: Boolean!
		updatedAt: DateTime
		amount: Float
	}

 type Resource @node(labels: ["Resource","Virtual"]){
	uid: String
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	category: String!
	className: String!
	count: Float!
	createdAt: DateTime!
	creatorId: String!
	deletorId: String!
	description: String!
	externalNode: Boolean!
	inventoriesHasVirtualRelation: [Inventory!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	inventoriesStoredIn: [Inventory!]! @relationship(type: "STORED_IN", direction: IN, properties: "ResourceInventoriesStoredInRelationship")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	measurementUnit: String!
	name: String!
	partNumber: String!
	referenceId: Float!
	referenceLabel: [String]!
	setNumber: String!
	structureName: String!
	supplier: String!
	tag: String!
	tagNumber: String!
	trId: String!
	type: Float!
	updatedAt: DateTime
}

type Spare @node(labels: ["Spare","Virtual"]) {
	
	uid: String
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	category: String!
	className: String!
	count: Float!
	createdAt: DateTime!
	creatorId: String!
	deletorId: String!
	description: String!
	externalNode: Boolean!
	inventoriesHasVirtualRelation: [Inventory!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	inventoriesStoredIn: [Inventory!]! @relationship(type: "STORED_IN", direction: IN, properties: "SpareInventoriesStoredInRelationship")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	measurementUnit: String!
	name: String!
	partNumber: String!
	referenceId: Float!
	referenceLabel: [String]!
	setNumber: String!
	structureName: String!
	supplier: String!
	tag: String!
	tagNumber: String!
	trId: String!
	type: Float!
	updatedAt: DateTime
}


type Inventory {
	uid: String
	labels: [String]
	hasVirtualRelationSpares: [Spare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationResources: [Resource!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	isDeleted: Boolean!
	name: String!
	storedInSpares: [Spare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "SpareInventoriesStoredInRelationship")
	storedInResources: [Resource!]! @relationship(type: "STORED_IN", direction: OUT, properties: "ResourceInventoriesStoredInRelationship")
	storedInMaterials: [Material!]! @relationship(type: "STORED_IN", direction: OUT, properties: "SpareInventoriesStoredInRelationship")  # resource... de olur
}

union Material = Spare | Resource

`;

export default InventoryModuleSchema;

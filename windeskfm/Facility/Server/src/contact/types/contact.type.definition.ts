import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const ContactModuleSchema = `#graphql

# scalar JSON


type ${Neo4jLabelEnum.CONTACT} @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	company: String!
	country: String!
	createdAt: DateTime!
	createdBy: String
	department: String!
	description: String
	email: String!
	externalIdentifier: String
	externalObject: String
	externalSystem: String
	familyName: String!
	formTypeId: String
	givenName: String
	hasVirtualRelationComponents: [FacilityComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSystems: [FacilitySystem!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationTypes: [FacilityType!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	manufacturedByTypes: [FacilityType!]! @relationship(type: "MANUFACTURED_BY", direction: OUT, properties: "ManufacturedByProperties")
	name: String
	organizationCode: String!
	phone: String!
	postalBox: String!
	postalCode: String!
	spacesCreatedBy: [Space!]! @relationship(type: "CREATED_BY", direction: IN, properties: "CreatedByProperties")
	stateRegion: String!
	street: String!
	supplierOfSpares: [FacilitySpare!]! @relationship(type: "SUPPLIER_OF", direction: OUT, properties: "SupplierOfProperties")
	tag: [String]!
	town: String!
	updatedAt: DateTime
	warrantyGuarantorLaborByComponents: [FacilityComponent!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "WarrantyGuarantorLaborByProperties")
	warrantyGuarantorLaborByTypes: [FacilityType!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "WarrantyGuarantorLaborByProperties")
	warrantyGuarantorPartsByComponents: [FacilityComponent!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "WarrantyGuarantorPartsByProperties")
	warrantyGuarantorPartsByTypes: [FacilityType!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "WarrantyGuarantorPartsByProperties")
    classifiedByContact_en: [OmniClass34_en!]!  @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
    classifiedByContact_tr: [OmniClass34_tr!]!  @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ParentOfProperties")
}




type ${Neo4jLabelEnum.CONTACT_MAIN}  @node(labels: ["Contacts"]) {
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
	parentOfContacts: [Contact!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfContacts")
}


type ${Neo4jLabelEnum.OMNICLASS_34} {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	parentCode: String!
	realm: String!
}

type ${Neo4jLabelEnum.OMNICLASS_34_EN} @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type ${Neo4jLabelEnum.OMNICLASS_34_TR} @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}


interface ParentOfContacts @relationshipProperties {
	isDeleted: Boolean!
}

interface CreatedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type FacilityComponent @node(labels: ["Virtual","Component"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	contactsWarrantyGuarantorLaborBy: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: IN, properties: "WarrantyGuarantorLaborByProperties")
	contactsWarrantyGuarantorPartsBy: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: IN, properties: "WarrantyGuarantorPartsByProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: Float!
	referenceLabel: [String]!
	trId: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualNodeLabels: [String]
	virtualPropertyFieldForTargetDatabase: String!
}

interface ManufacturedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface SupplierOfProperties @relationshipProperties {
	isDeleted: Boolean!
}
# type ${Neo4jLabelEnum.OMNICLASS_34} @mutation(operations: []) {

#     id : Int @unique
#     canDelete: Boolean
#     canDisplay: Boolean
#     code: String
#     isActive: Boolean
#     isDeleted: Boolean
#     key: String
#     language: String
#     name: String
#     realm: String
#     parentCode: String
#     childOfOmniClass34: [OmniClass34_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
#     childOfOmniClass34: [OmniClass34_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# }

interface WarrantyGuarantorLaborByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface WarrantyGuarantorPartsByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type FacilitySystem @node(labels: ["Virtual","System"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: Float!
	referenceLabel: [String]!
	trId: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualNodeLabels: [String]!
	virtualPropertyFieldForTargetDatabase: String!
}


 `;

export default ContactModuleSchema;

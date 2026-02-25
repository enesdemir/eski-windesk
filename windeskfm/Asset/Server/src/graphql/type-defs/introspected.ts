import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import ResourceModuleSchema from 'src/resources/types/resource.type.definition';
import SpareModuleSchema from 'src/spare/types/spare.type.definition';
import { SystemsModule } from 'src/systems/systems.module';
import SystemModuleSchema from 'src/systems/types/systems.type.definition';
import ComponentModuleSchema from 'src/component/types/component.type.definition';

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}
interface AssetAssignedtoProperties @relationshipProperties {
	hasDone: Boolean!
	isDeleted: Boolean!
	taskId: Float!
}

type Asset @mutation(operations: []) {
	id: Int 
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

type AssetType @mutation(operations: []) {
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
	typesAssetTypeBy: [Type!]! @relationship(type: "ASSET_TYPE_BY", direction: IN, properties: "AssetTypeByProperties")
}

interface AssetTypeByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type AssetType_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type AssetType_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type BlockHeader @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	description: String!
	documentNo: String!
	etNumber: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	orderDate: String!
	orderType: String!
	requesterName: String!
	requesting: String!
	status: String!
	tag: [String]!
	trId: String!
	updatedAt: DateTime
}

type BlockHeaders @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	name: String!
	realm: String!
}

type BlockMaterial @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	description: String!
	headerText: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	materialId: String!
	name: String!
	quantity: Float!
	return: String
	status: String!
	stock: Float!
	storage: String!
	tag: [String]!
	trId: String!
	type: String!
	type_code: String!
	updatedAt: DateTime
}

interface AssetBrandByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type BrandModel @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String
	code: String!
	createdAt: DateTime
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	parentCode: String
	realm: String
	tag: [String]
	typesBrandBy: [Type!]! @relationship(type: "BRAND_BY", direction: IN, properties: "AssetBrandByProperties")
	typesTypeClassifiedBy: [Type!]! @relationship(type: "TYPE_CLASSIFIED_BY", direction: IN, properties: "AssetTypeClassifiedByProperties")
	updatedAt: DateTime
}

type BrandModel_en {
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

type BrandModel_tr {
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

type Classification {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

interface AssetClassifiedByProperties @relationshipProperties {
	isDeleted: Boolean!
}
type AssetServerImage @node(labels: ["Image"]) {
   canDisplay: Boolean
    description: String
    main: Boolean
    className: String
    isActive: Boolean
    url: String
    createdAt: DateTime
    isDeleted: Boolean
    name: String
    canDelete: Boolean
    tag: [String]
    componentKey: String
    key: String
    updatedAt: DateTime
	id: Int
}

type AssetServerDocument @node(labels: ["Document"]) {
	canDisplay: Boolean
    isDeleted: Boolean
    name: String
    className: String
    canDelete: Boolean
    type: String
    isActive: Boolean
    componentKey: String
    url: String
	key: String
    updatedAt: DateTime
	id: Int
}
interface AssetImageOfRelation @relationshipProperties {
	id: Int
	isDeleted: Boolean!
}

interface AssetDocumentOfRelation @relationshipProperties {
	id: Int
	isDeleted: Boolean!
}

type AssetServerComponent @node(labels: ["Component"]) {
	id: Int
	labels: [String]
	assetIdentifier: String!
	barCode: String!
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	classifiedByDurationUnits: [DurationUnit!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	createdAt: DateTime!
	createdByContacts: [ContactVirtual!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetCreatedByProperties")
	description: String!
	documents: [AssetServerDocument!]! @relationship(type: "DOCUMENT_OF", direction: OUT, properties: "AssetDocumentOfRelation")
	externalNode: Boolean!
	hasVirtualRelationContacts: [ContactVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationFaults: [Fault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	images: [AssetServerImage!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "AssetImageOfRelation")
	installationDate: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	locatedInFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "LOCATED_IN", direction: OUT, properties: "AssetLocatedInProperties")
	name: String!
	parentId: String
	processedByFaults: [Fault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "AssetProcessedByProperties")
	serialNo: String
	systemsSystemOf: [AssetSystem!]! @relationship(type: "SYSTEM_OF", direction: IN, properties: "AssetSystemOfProperties")
	tag: [String]!
	tagNumber: String!
	trId: String!
	type: String
	updatedAt: DateTime
	warrantyDurationLabor: Float!
	warrantyDurationParts: Float!
	warrantyDurationUnitByDurationUnits: [DurationUnit!]! @relationship(type: "WARRANTY_DURATION_UNIT_BY", direction: OUT, properties: "AssetWarrantyDurationUnitByProperties")
	warrantyGuarantorLaborByContacts: [ContactVirtual!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "AssetWarrantyGuarantorLaborByProperties")
	warrantyGuarantorPartsByContacts: [ContactVirtual!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "AssetWarrantyGuarantorPartsByProperties")
	warrantyStartDate: String!
}

type ConsumptionHeader {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	consumptionReason: String!
	createdAt: DateTime!
	description: String!
	documentNo: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	orderDate: String!
	status: String!
	tag: [String]!
	trId: String!
	updatedAt: DateTime
	workOrderNo: String!
}

type ConsumptionHeaders {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	name: String!
	realm: String!
}

type ContactVirtual @node(labels: ["Contact","Virtual"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	componentsCreatedBy: [AssetServerComponent!]! @relationship(type: "CREATED_BY", direction: IN, properties: "AssetCreatedByProperties")
	componentsHasVirtualRelation: [AssetServerComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	componentsWarrantyGuarantorLaborBy: [AssetServerComponent!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: IN, properties: "AssetWarrantyGuarantorLaborByProperties")
	componentsWarrantyGuarantorPartsBy: [AssetServerComponent!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: IN, properties: "AssetWarrantyGuarantorPartsByProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	sparesHasVirtualRelation: [AssetSpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	sparesSupplierOf: [AssetSpare!]! @relationship(type: "SUPPLIER_OF", direction: IN, properties: "AssetSupplierOfProperties")
	systemsCreatedBy: [AssetSystem!]! @relationship(type: "CREATED_BY", direction: IN, properties: "AssetCreatedByProperties")
	trId: String!
	type: String!
	typesCreatedBy: [Type!]! @relationship(type: "CREATED_BY", direction: IN, properties: "AssetCreatedByProperties")
	typesHasVirtualRelation: [Type!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	typesManufacturedBy: [Type!]! @relationship(type: "MANUFACTURED_BY", direction: IN, properties: "AssetManufacturedByProperties")
	typesWarrantyGuarantorLaborBy: [Type!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: IN, properties: "AssetWarrantyGuarantorLaborByProperties")
	typesWarrantyGuarantorPartsBy: [Type!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: IN, properties: "AssetWarrantyGuarantorPartsByProperties")
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyField: String!
}

type CostCenter {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	tag: [String]!
	updatedAt: DateTime
}

type CostCenter_en {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

type CostCenter_tr {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

interface AssetCreatedByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

type Domest_c @node(labels: "Domestıc") {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	tag: [String]!
	updatedAt: DateTime
}

type Domest_c_en @node(labels: "Domestıc_en") {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

type DurationUnit {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	componentsClassifiedBy: [AssetServerComponent!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "AssetClassifiedByProperties")
	componentsWarrantyDurationUnitBy: [AssetServerComponent!]! @relationship(type: "WARRANTY_DURATION_UNIT_BY", direction: IN, properties: "AssetWarrantyDurationUnitByProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	typesDurationUnitBy: [Type!]! @relationship(type: "DURATION_UNIT_BY", direction: IN, properties: "AssetDurationUnitByProperties")
	typesWarrantyDurationUnitBy: [Type!]! @relationship(type: "WARRANTY_DURATION_UNIT_BY", direction: IN, properties: "AssetWarrantyDurationUnitByProperties")
}

interface AssetDurationUnitByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type DurationUnit_en {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type DurationUnit_tr {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type AssetFacilityStructure @node(labels: ["FacilityStructure","Virtual"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	class: String
	componentsHasVirtualRelation: [AssetServerComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	componentsLocatedIn: [AssetServerComponent!]! @relationship(type: "LOCATED_IN", direction: IN, properties: "AssetLocatedInProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String
	referenceLabel: [String]!
	sparesHasVirtualRelation: [AssetSpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	resourcesHasVirtualRelation: [Resource!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	sparesStoredIn: [AssetSpare!]! @relationship(type: "STORED_IN", direction: IN, properties: "AssetStoredInProperties")
	resourcesStoredIn: [Resource!]! @relationship(type: "STORED_IN", direction: IN, properties: "AssetStoredInProperties")
	trId: String!
	type: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyField: String!
}


type AssetWarehouse @node(labels: ["WareHouse","Virtual"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	class: String
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	sparesHasVirtualRelation: [AssetSpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	resourcesHasVirtualRelation: [Resource!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	sparesStoredIn: [AssetSpare!]! @relationship(type: "STORED_IN", direction: IN, properties: "AssetStoredInProperties")
	resourcesStoredIn: [Resource!]! @relationship(type: "STORED_IN", direction: IN, properties: "AssetStoredInProperties")
	trId: String!
	type: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyField: String!
}


type Fault @node(labels: ["Task","Fault","Virtual"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	componentsHasVirtualRelation: [AssetServerComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	componentsProcessedBy: [AssetServerComponent!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "AssetProcessedByProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	trId: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyFieldForTargetDatabase: String!
}

interface AssetHasVirtualRelationProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String
}

type Headers {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	name: String!
	realm: String!
}

type Infra @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	isDeleted: Boolean!
	name: String!
	nodeType: String!
	realm: String!
}

type Language_Config @mutation(operations: []) {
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
}

interface AssetLocatedInProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetManufacturedByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

type MaterialGroup @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
}

type MaterialGroup_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type MaterialGroup_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type MeasurementUnit @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	measurementUnitTrsParentOf: [MeasurementUnit_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "AssetParentOfProperties")
	name: String!
	tag: [String]
	typesMeasurementUnitBy: [Type!]! @relationship(type: "MEASUREMENT_UNIT_BY", direction: IN, properties: "AssetMeasurementUnitByProperties")
	resourceMeasurementUnitBy: [Resource!]! @relationship(type: "MEASUREMENT_UNIT_BY", direction: IN, properties: "AssetMeasurementUnitByProperties")
	updatedAt: DateTime
}

interface AssetMeasurementUnitByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type MeasurementUnit_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type MeasurementUnit_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	parentOfMeasurementUnits: [MeasurementUnit!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "AssetParentOfProperties")
	realm: String!
}

type OmniClass21 @mutation(operations: []) {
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
	systemsClassifiedBy: [AssetSystem!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "AssetClassifiedByProperties")
}

type OmniClass21_en @mutation(operations: []) {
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

type OmniClass21_tr @mutation(operations: []) {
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

type OmniClass23 @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String
	code: String!
	createdAt: DateTime
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	parentCode: String
	realm: String
	tag: [String]
	typesClassifiedBy: [Type!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "AssetClassifiedByProperties")
	updatedAt: DateTime
}

type OmniClass23_en @mutation(operations: []) {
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

type OmniClass23_tr @mutation(operations: []) {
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

type OrderId @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	tag: [String]!
	updatedAt: DateTime
}

type OrderId_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

interface AssetParentOfProperties @relationshipProperties {
	isDeleted: Boolean
	trId: String
}

type PaymentRequests @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	realm: String!
}

interface AssetProcessedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type PurchasingGroup @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
}

type PurchasingGroup_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type ResourceType @mutation(operations: []) {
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
}

type ResourceType_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type ResourceType_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type Resources @mutation(operations: []) {
	id: Int
	labels: [String]
	isActive: Boolean!
	isDeleted: Boolean!
	name: String!
	realm: String!
}

type AssetRoot @node(labels: ["Root"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
	}

type Sat @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

type SatHeader @mutation(operations: []) {
	id: Int
	labels: [String]
	approving: String!
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	description: String!
	documentNo: String!
	etNumber: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	orderDate: String!
	orderTime: String!
	orderType: String!
	requesterName: String!
	requesting: String!
	status: String!
	tag: [String]!
	topic: String!
	trId: String!
	updatedAt: DateTime
}

type SatHeaders @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	name: String!
	realm: String!
}

type SatMaterial @mutation(operations: []) {
	id: Int
	labels: [String]
	accountAssignment: String!
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	materialId: String!
	name: String!
	preqItem: String!
	preqPrice: Float!
	quantity: Float!
	shortText: String!
	status: String!
	tag: [String]!
	trId: String!
	type: String!
	type_code: String!
	updatedAt: DateTime
}

# type Service @mutation(operations: []) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	className: String!
# 	classifiedByServiceCategories: [ServiceCategories!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
# 	createdAt: DateTime!
# 	currency: String!
# 	description: String!
# 	externalNode: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	materialGroupCode: String!
# 	name: String!
# 	plant: String!
# 	purchaseGroupCode: String!
# 	serviceType: String!
# 	tag: String!
# 	trId: String!
# 	unit: String!
# 	updatedAt: DateTime
# }

type ServiceCategories @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	parentCode: String!
	servicesClassifiedBy: [Service!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "AssetClassifiedByProperties")
}

type ServiceCategories_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type ServiceCategories_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type ServiceTypes @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
}

type ServiceTypes_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type ServiceTypes_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type Services @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	name: String!
	realm: String!
}

interface AssetTypeProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean!
}

type AssetSpare @node(labels: ["Spare"])  @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	count: Float!
	createdAt: DateTime!
	creatorId: String!
	deletorId: String!
	description: String!
	externalNode: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	partNumber: String!
	setNumber: String!
	supplier: String!
	tag: [String]
	tagNumber: String
	trId: String!
	updatedAt: DateTime
	assetType: [Type!]! @relationship(type: "PARENT_OF", direction: IN, properties: "AssetTypeProperties")
	#hasVirtualRelationContacts: [ContactVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	storedInFacilityStructures: [AssetWarehouse!]! @relationship(type: "STORED_IN", direction: OUT, properties: "AssetStoredInProperties")
	#supplierOfContacts: [ContactVirtual!]! @relationship(type: "SUPPLIER_OF", direction: OUT, properties: "AssetSupplierOfProperties")
	classifiedBySpareTypes: [SpareType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	images: [AssetServerImage!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "AssetImageOfRelation")
	documents: [AssetServerDocument!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "AssetDocumentOfRelation")
}



type Resource @node(labels: ["Resource"])  @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	classifiedBySpareTypes: [SpareType!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	count: Float!
	createdAt: DateTime!
	creatorId: String!
	deletorId: String!
	description: String!
	externalNode: Boolean!
	hasVirtualRelationContacts: [ContactVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationWareHouses: [AssetWarehouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	partNumber: String
	setNumber: String!
	storedInFacilityStructures: [AssetWarehouse!]! @relationship(type: "STORED_IN", direction: OUT, properties: "AssetStoredInProperties")
	supplier: String!
	supplierOfContacts: [ContactVirtual!]! @relationship(type: "SUPPLIER_OF", direction: OUT, properties: "AssetSupplierOfProperties")
	tag: [String]
	tagNumber: String
	trId: String!
	updatedAt: DateTime
	assetType: [Type!]! @relationship(type: "PARENT_OF", direction: IN, properties: "AssetTypeProperties")
	measurementUnitByMeasurementUnits: [MeasurementUnit!]! @relationship(type: "MEASUREMENT_UNIT_BY", direction: OUT, properties: "AssetMeasurementUnitByProperties")
}


type SpareType @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String
	code: String!
	createdAt: DateTime
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	sparesClassifiedBy: [AssetSpare!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "AssetClassifiedByProperties")
	tag: [String]
	updatedAt: DateTime
}

type SpareType_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

type SpareType_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
}

interface AssetStoredInProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
  	reserved: Float!
	amount: Float!
}


interface AssetSupplierOfProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

type AssetSystem @node(labels: ["System"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	className: String!
	classifiedByOmniClass21S: [OmniClass21!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	createdAt: DateTime!
	#createdByContacts: [ContactVirtual!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetCreatedByProperties")
	description: String!
	documents: String
	externalIdentifier: String!
	externalObject: String!
	externalSystem: String!
	images: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	systemOfComponents: [AssetServerComponent!]! @relationship(type: "SYSTEM_OF", direction: OUT, properties: "AssetSystemOfProperties")
	tag: [String]!
	trId: String
	typeOfSystemTypes: [Type!]! @relationship(type: "TYPE_OF_SYSTEM", direction: OUT, properties: "AssetTypeOfSystemProperties")
	updatedOn: String!
}

interface AssetSystemOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

type System_Config @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

type AssetSystems @node(labels: ["Systems"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	realm: String!
}

type Type @mutation(operations: []) {
	id: Int
	labels: [String]
	assetTypeByAssetTypes: [AssetType!]! @relationship(type: "ASSET_TYPE_BY", direction: OUT, properties: "AssetTypeByProperties")
	brandByBrandModels: [BrandModel!]! @relationship(type: "BRAND_BY", direction: OUT, properties: "AssetBrandByProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	classifiedByOmniClass23S: [OmniClass23!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	createdAt: DateTime!
	#createdByContacts: [ContactVirtual!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetCreatedByProperties")
	description: String!
	durationUnitByDurationUnits: [DurationUnit!]! @relationship(type: "DURATION_UNIT_BY", direction: OUT, properties: "AssetDurationUnitByProperties")
	expectedLife: Float!
	externalNode: Boolean!
	#hasVirtualRelationContacts: [ContactVirtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationType2S: [Type2!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	#manufacturedByContacts: [ContactVirtual!]! @relationship(type: "MANUFACTURED_BY", direction: OUT, properties: "AssetManufacturedByProperties")
	measurementUnitByMeasurementUnits: [MeasurementUnit!]! @relationship(type: "MEASUREMENT_UNIT_BY", direction: OUT, properties: "AssetMeasurementUnitByProperties")
	modelNo: String!
	modelReference: String!
	name: String!
	nominalHeight: Float!
	nominalLength: Float!
	nominalWidth: Float!
	replacementCost: Float!
	superSet: String!
	systemsTypeOfSystem: [AssetSystem!]! @relationship(type: "TYPE_OF_SYSTEM", direction: IN, properties: "AssetTypeOfSystemProperties")
	components: [AssetServerComponent!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "AssetParentOfProperties")
	tag: [String]!
	trId: String!
	typeClassifiedByBrandModels: [BrandModel!]! @relationship(type: "TYPE_CLASSIFIED_BY", direction: OUT, properties: "AssetTypeClassifiedByProperties")
	typeClassifiedByTypeClassifications: [TypeClassification!]! @relationship(type: "TYPE_CLASSIFIED_BY", direction: OUT, properties: "AssetTypeClassifiedByProperties")
	updatedAt: DateTime
	warrantyDurationLabor: Float!
	warrantyDurationParts: Float!
	warrantyDurationUnitByDurationUnits: [DurationUnit!]! @relationship(type: "WARRANTY_DURATION_UNIT_BY", direction: OUT, properties: "AssetWarrantyDurationUnitByProperties")
	#warrantyGuarantorLaborByContacts: [ContactVirtual!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "AssetWarrantyGuarantorLaborByProperties")
	#warrantyGuarantorPartsByContacts: [ContactVirtual!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "AssetWarrantyGuarantorPartsByProperties")
	wdRelationType2S: [Type2!]! @relationship(type: "WD_RELATION", direction: OUT, properties: "AssetWdRelationProperties")
}

type Type2 @node(labels: ["Type","Virtual"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: Float!
	referenceLabel: [String]!
	typesHasVirtualRelation: [Type!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	typesWdRelation: [Type!]! @relationship(type: "WD_RELATION", direction: IN, properties: "AssetWdRelationProperties")
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualNodeLabels: [String]!
	virtualPropertyFieldForTargetDatabase: String!
}

type TypeClassification @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String
	code: String!
	createdAt: DateTime
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	parentCode: String
	tag: [String]
	typesTypeClassifiedBy: [Type!]! @relationship(type: "TYPE_CLASSIFIED_BY", direction: IN, properties: "AssetTypeClassifiedByProperties")
	updatedAt: DateTime
}

type TypeClassification_en @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

type TypeClassification_tr @mutation(operations: []) {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
}

interface AssetTypeClassifiedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetTypeOfSystemProperties @relationshipProperties {
	isDeleted: Boolean!
}

type TypesParent @node(labels: ["Types"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	description: String
	isActive: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	realm: String!
	tag: [String]
	updatedAt: DateTime
}

interface AssetWarrantyDurationUnitByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetWarrantyGuarantorLaborByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetWarrantyGuarantorPartsByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetWdRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}

type _Sipari_ @node(labels: "İçSipariş") @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	name: String!
	tag: [String]!
	updatedAt: DateTime
}

type _Sipari__tr @node(labels: "İçSipariş_tr") @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	code: String!
	createdAt: DateTime!
	description: String!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

${SpareModuleSchema}
${ResourceModuleSchema}
${SystemModuleSchema}
${ComponentModuleSchema}


`;

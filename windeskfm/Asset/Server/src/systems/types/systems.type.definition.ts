import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const SystemModuleSchema = `#graphql
scalar JSON

interface AssetAssignedtoProperties @relationshipProperties {
	hasDone: Boolean!
	isDeleted: Boolean!
	taskId: Float!
}

interface AssetTypeByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetBrandByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetClassifiedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetImageOfRelation @relationshipProperties {
	id: Int
	isDeleted: Boolean!
}

interface AssetDocumentOfRelation @relationshipProperties {
	id: Int
	isDeleted: Boolean!
}

interface AssetCreatedByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetDurationUnitByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetHasVirtualRelationProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String
}

interface AssetLocatedInProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetManufacturedByProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetMeasurementUnitByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetParentOfProperties @relationshipProperties {
	isDeleted: Boolean
	trId: String
}

interface AssetProcessedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetStoredInProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
	reserved: Float
	amount: Float
}

interface AssetSupplierOfProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String!
}

interface AssetSystemOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetTypeClassifiedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface AssetTypeOfSystemProperties @relationshipProperties {
	isDeleted: Boolean!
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

interface AssetTypeProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean!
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

type BlockHeaderMain @node(labels: ["BlockHeaders"]) @mutation(operations: []) {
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

type BrandModel_en @mutation(operations: []) {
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

type BrandModel_tr @mutation(operations: []) {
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

type Classification @mutation(operations: []) {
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

type AssetServerImage @node(labels: ["Image"]) @mutation(operations: []) {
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
}

type AssetServerDocument @node(labels: ["Document"])  @mutation(operations: []) {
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
}


type ConsumptionHeader  @mutation(operations: []) {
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

type ConsumptionHeaderMain @node(labels: ["ConsumptionHeaders"])  @mutation(operations: []) {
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

type Contact @node(labels: ["Contact","Virtual"])  @mutation(operations: []) {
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

type CostCenter  @mutation(operations: []) {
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

type CostCenter_en  @mutation(operations: []) {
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

type CostCenter_tr  @mutation(operations: []) {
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

type Domest_c @node(labels: "Domestıc")  @mutation(operations: []) {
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

type Domest_c_en @node(labels: "Domestıc_en")  @mutation(operations: []) {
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

type DurationUnit  @mutation(operations: []) {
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

type DurationUnit_en @mutation(operations: []) {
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

type DurationUnit_tr  @mutation(operations: []) {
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

type AssetFacilityStructure @node(labels: ["FacilityStructure","Virtual"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	class: String
	componentsHasVirtualRelation: [AssetServerComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	componentsLocatedIn: [AssetServerComponent!]! @relationship(type: "LOCATED_IN", direction: OUT, properties: "AssetLocatedInProperties")
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String
	referenceLabel: [String]!
	sparesHasVirtualRelation: [AssetSpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "AssetHasVirtualRelationProperties")
	sparesStoredIn: [AssetSpare!]! @relationship(type: "STORED_IN", direction: IN, properties: "AssetStoredInProperties")
	trId: String!
	type: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyField: String!
}

type Fault @node(labels: ["Task","Fault","Virtual"]) @mutation(operations: []) {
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

type HeadersNode @node(labels:["Headers"]) @mutation(operations: []) {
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
	updatedAt: DateTime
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

type PaymentRequestsNode @node(labels: ["PaymentRequests"]) @mutation(operations: []) {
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

type ResourcesMain @node(labels:["Resources"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	isActive: Boolean!
	isDeleted: Boolean!
	name: String!
	realm: String!
}

type Root @mutation(operations: []) {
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

type SatHeaderMain @node(labels: ["SatHeaders"]) @mutation(operations: []) {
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

type Service @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	className: String!
	classifiedByServiceCategories: [ServiceCategoriesNode!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	createdAt: DateTime!
	currency: String!
	description: String!
	externalNode: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	materialGroupCode: String!
	name: String!
	plant: String!
	purchaseGroupCode: String!
	serviceType: String!
	tag: String!
	trId: String!
	unit: String!
	updatedAt: DateTime
}

type ServiceCategoriesNode @node(labels:["ServiceCategories"]) @mutation(operations: []) {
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

type ServiceTypesNode @node(labels:["ServiceTypes"]) @mutation(operations: []) {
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

type ServiceMain @node(labels: ["Services"]) @mutation(operations: []) {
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
	setNumber: String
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

type AssetSpare @node(labels: ["Spare"])  @mutation(operations: []) {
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
	hasVirtualRelationContacts: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	partNumber: String!
	setNumber: String!
	storedInFacilityStructures: [AssetWarehouse!]! @relationship(type: "STORED_IN", direction: OUT, properties: "AssetStoredInProperties")
	supplier: String!
	supplierOfContacts: [Contact!]! @relationship(type: "SUPPLIER_OF", direction: OUT, properties: "AssetSupplierOfProperties")
	tag: [String]
	tagNumber: String!
	trId: String!
	updatedAt: DateTime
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

type SpareTypeEn @node(labels:["SpareType_en"]) @mutation(operations: []) {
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

type SpareTypeTr @node(labels:["SpareType_tr"]) @mutation(operations: []) {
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

type AssetSystem @node(labels: ["System"]) @mutation(operations: []) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	className: String!
	classifiedByOmniClass21S: [OmniClass21!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "AssetClassifiedByProperties")
	createdAt: DateTime!
	createdByContacts: [Contact!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetCreatedByProperties")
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

type AssetSystemMain @node(labels: ["Systems"]) @mutation(operations: []) {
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
	createdByContacts: [Contact!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetCreatedByProperties")
	description: String!
	durationUnitByDurationUnits: [DurationUnit!]! @relationship(type: "DURATION_UNIT_BY", direction: OUT, properties: "AssetDurationUnitByProperties")
	expectedLife: Float!
	externalNode: Boolean!
	hasVirtualRelationContacts: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	hasVirtualRelationType2S: [Type2!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "AssetHasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	manufacturedByContacts: [Contact!]! @relationship(type: "MANUFACTURED_BY", direction: OUT, properties: "AssetManufacturedByProperties")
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
	warrantyGuarantorLaborByContacts: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "AssetWarrantyGuarantorLaborByProperties")
	warrantyGuarantorPartsByContacts: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "AssetWarrantyGuarantorPartsByProperties")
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



`
export default SystemModuleSchema


import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import ClassificationModuleSchema from 'src/classification/types/classification.type.definition';
import ContactModuleSchema from 'src/contact/types/contact.type.definition';
import FacilityModuleSchema from 'src/facility-structures/types/facility.type.definition';
import InfraModuleSchema from 'src/infra/types/infra.type.definition';
import JointSpaceModuleSchema from 'src/jointspace/types/jointspace.type.definition';
import WarehouseModuleSchema from 'src/warehouse/types/warehouse.type.definition';
import ZoneModuleSchema from 'src/zone/types/zone.type.definition';
import FloorPlanModuleSchema from 'src/floor-plan/types/floor-plan.type.definition';
import FacilityOperationsModuleSchema from "src/facility-operations/types/facility-operations.type.definition"


export default `#graphql
 scalar JSON
# type JWT @jwt {
#     roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
# }

# interface IsAProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }
# interface AutorizedGroupProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }
# interface DeliveredspareofProperties @relationshipProperties {
# 	hasApproved: Boolean!
# 	isDeleted: Boolean!
# 	requestedUserId: String!
# 	taskId: Float!
# 	reserved: Int
# }

# type ApplicationGroup @node(labels: ["Virtual","ApplicationGroup"]) {
# 	canDelete: Boolean!
# 	createdAt: DateTime!
# 	isDeleted: Boolean!
# 	key: String!
# 	referenceId: String!
# 	referenceLabel: [String]!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# 	wareHousesAutorizedGroup: [WareHouse!]! @relationship(type: "AUTORIZED_GROUP", direction: IN, properties: "AutorizedGroupProperties")
# }
# type AllowedStructure {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	facilityTypesParentOf: [FacilityType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# }

# type Block {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	description: String
# 	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
# 	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	tag: [String]
# }

# type Building {
# 	id: Int
# 	labels: [String]
# 	address: String!
# 	areaMeasurement: Float!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String
# 	contractor: String!
# 	createdAt: DateTime!
# 	description: String!
# 	documentOfDocuments: [Document!]! @relationship(type: "DOCUMENT_OF", direction: OUT, properties: "DocumentOfProperties")
# 	externalFacilityIdentifier: String
# 	externalFacilityObject: String
# 	externalIdentifier: String
# 	externalObject: String
# 	externalSiteIdentifier: String
# 	externalSiteObject: String
# 	externalSystem: String
# 	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	imageOfImages: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	operator: String!
# 	owner: String!
# 	phase: String!
# 	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
# 	projectDescription: String!
# 	projectName: String!
# 	siteDescription: String!
# 	siteName: String!
# 	status: String
# 	statusByFacilityStatuses: [FacilityStatus!]! @relationship(type: "STATUS_BY", direction: OUT, properties: "StatusByProperties")
# 	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	tag: [String]!
# 	updatedOn: String
# }

# type Calendar {
# 	id: Int
# 	labels: [String]
# 	calendarsParentOf: [Calendars!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	calendartimezoneisTimeZones: [TimeZone!]! @relationship(type: "CALENDARTIMEZONEIS", direction: OUT)
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	default: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	offDays: String!
# }

# type Calendars {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	name: String!
# 	nodesCanDelete: Boolean!
# 	parentOfCalendars: [Calendar!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type Classification {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	createdAt: DateTime
# 	createdBy: String
# 	description: String
# 	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	nodeType: String
# 	parentOfFacilityDocTypesEns: [FacilityDocTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityDocTypesTrs: [FacilityDocTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityFloorTypesEns: [FacilityFloorTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityFloorTypesTrs: [FacilityFloorTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityStatusEns: [FacilityStatus_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityStatusTrs: [FacilityStatus_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityZoneTypesEns: [FacilityZoneTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityZoneTypesTrs: [FacilityZoneTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	tag: [String]
# 	updatedAt: DateTime
# }

# interface ClassifiedByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type FacilityComponent @node(labels: ["Virtual","Component"]) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	contactsWarrantyGuarantorLaborBy: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: IN, properties: "WarrantyGuarantorLaborByProperties")
# 	contactsWarrantyGuarantorPartsBy: [Contact!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: IN, properties: "WarrantyGuarantorPartsByProperties")
# 	createdAt: DateTime!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	referenceId: Float!
# 	referenceLabel: [String]!
# 	trId: String!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# 	virtualNodeLabels: [String]
# 	virtualPropertyFieldForTargetDatabase: String!
# }

# type Contact {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	className: String!
# 	company: String!
# 	country: String!
# 	createdAt: DateTime!
# 	createdBy: String
# 	department: String!
# 	description: String
# 	email: String!
# 	externalIdentifier: String
# 	externalObject: String
# 	externalSystem: String
# 	familyName: String!
# 	formTypeId: String
# 	givenName: String
# 	hasVirtualRelationComponents: [FacilityComponent!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSystems: [FacilitySystem!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationTypes: [FacilityType!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	manufacturedByTypes: [FacilityType!]! @relationship(type: "MANUFACTURED_BY", direction: OUT, properties: "ManufacturedByProperties")
# 	name: String
# 	organizationCode: String!
# 	phone: String!
# 	postalBox: String!
# 	postalCode: String!
# 	spacesCreatedBy: [Space!]! @relationship(type: "CREATED_BY", direction: IN, properties: "CreatedByProperties")
# 	stateRegion: String!
# 	street: String!
# 	supplierOfSpares: [FacilitySpare!]! @relationship(type: "SUPPLIER_OF", direction: OUT, properties: "SupplierOfProperties")
# 	tag: [String]!
# 	town: String!
# 	updatedAt: DateTime
# 	warrantyGuarantorLaborByComponents: [FacilityComponent!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "WarrantyGuarantorLaborByProperties")
# 	warrantyGuarantorLaborByTypes: [FacilityType!]! @relationship(type: "WARRANTY_GUARANTOR_LABOR_BY", direction: OUT, properties: "WarrantyGuarantorLaborByProperties")
# 	warrantyGuarantorPartsByComponents: [FacilityComponent!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "WarrantyGuarantorPartsByProperties")
# 	warrantyGuarantorPartsByTypes: [FacilityType!]! @relationship(type: "WARRANTY_GUARANTOR_PARTS_BY", direction: OUT, properties: "WarrantyGuarantorPartsByProperties")
# }

# type ContactMain  @node(labels: ["Contacts"]) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	description: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	realm: String!
# 	tag: [String]!
# 	updatedAt: DateTime
# 	parentOfContacts: [Contact!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfContacts")
# }

# interface ParentOfContacts @relationshipProperties {
# 	isDeleted: Boolean!
# }

# interface CreatedByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type Document {
# 	id: Int
# 	labels: [String]
# 	buildingsDocumentOf: [Building!]! @relationship(type: "DOCUMENT_OF", direction: IN, properties: "DocumentOfProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	structureKey: String!
# 	type: String!
# 	url: String!
# }

# interface DocumentOfProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type FacilityDocTypes {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	facilityDocTypesEnsParentOf: [FacilityDocTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	facilityDocTypesTrsParentOf: [FacilityDocTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# }

# type FacilityDocTypes_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityDocTypes: [FacilityDocTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityDocTypes_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityDocTypes: [FacilityDocTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityFloorTypes {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	facilityFloorTypesEnsParentOf: [FacilityFloorTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	facilityFloorTypesTrsParentOf: [FacilityFloorTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	floorsClassifiedBy: [Floor!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# }

# type FacilityFloorTypes_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityFloorTypes: [FacilityFloorTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityFloorTypes_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityFloorTypes: [FacilityFloorTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityStatus {
# 	id: Int
# 	labels: [String]
# 	buildingsStatusBy: [Building!]! @relationship(type: "STATUS_BY", direction: IN, properties: "StatusByProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	facilityStatusEnsParentOf: [FacilityStatus_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	facilityStatusTrsParentOf: [FacilityStatus_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	spacesStatusBy: [Space!]! @relationship(type: "STATUS_BY", direction: IN, properties: "StatusByProperties")
# }

# type FacilityStatus_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityStatuses: [FacilityStatus!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityStatus_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityStatuses: [FacilityStatus!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityStructure {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	description: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	realm: String!
# 	tag: [String]!
# 	updatedAt: DateTime
# }

# type FacilityType {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	facilityTypesEnsParentOf: [FacilityTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	facilityTypesTrsParentOf: [FacilityTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isBlocked: Boolean
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	nodeType: String!
# 	parentOfAllowedStructures: [AllowedStructure!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityTypeProperties: [FacilityTypeProperty!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# }

# type FacilityTypeProperty {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	dataType: String!
# 	facilityTypesParentOf: [FacilityType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	index: Float!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	label: String!
# 	options: [String]!
# 	placeHolder: String!
# 	rules: [String]!
# 	type: String!
# }

# type FacilityTypes_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityTypes: [FacilityType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	typesParentOf: [Types!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type FacilityTypes_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityTypes: [FacilityType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	typesParentOf: [Types!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type FacilityZoneTypes {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	facilityZoneTypesEnsParentOf: [FacilityZoneTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	facilityZoneTypesTrsParentOf: [FacilityZoneTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# }

# type FacilityZoneTypes_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityZoneTypes: [FacilityZoneTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityZoneTypes_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentOfFacilityZoneTypes: [FacilityZoneTypes!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type FacilityFault @node(labels: ["Task","Virtual","Fault"]) {
# 	id: Int
# 	labels: [String]
# 	blocksHasVirtualRelation: [Block!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	blocksProcessedBy: [Block!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
# 	buildingsHasVirtualRelation: [Building!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	buildingsProcessedBy: [Building!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
# 	canDelete: Boolean!
# 	createdAt: DateTime!
# 	floorsHasVirtualRelation: [Floor!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	floorsProcessedBy: [Floor!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
# 	isDeleted: Boolean!
# 	jointSpacesProcessedBy: [JointSpace!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
# 	key: String!
# 	name: String!
# 	referenceId: String!
# 	referenceLabel: [String]!
# 	spacesHasVirtualRelation: [Space!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	spacesProcessedBy: [Space!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
# 	trId: String!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# 	virtualPropertyFieldForTargetDatabase: String!
# }

# type Floor {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	classifiedByFacilityFloorTypes: [FacilityFloorTypes!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ClassifiedByProperties")
# 	code: String
# 	createdAt: DateTime!
# 	description: String!
# 	elevation: String!
# 	externalIdentifier: String
# 	externalObject: String
# 	externalSystem: String
# 	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
# 	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	tag: [String]!
# }

# interface HasVirtualRelationProperties @relationshipProperties {
# 	isDeleted: Boolean!
# 	trId: String
# }

# type Image {
# 	id: Int
# 	labels: [String]
# 	buildingsImageOf: [Building!]! @relationship(type: "IMAGE_OF", direction: IN, properties: "ImageOfProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	main: Boolean!
# 	name: String!
# 	spacesImageOf: [Space!]! @relationship(type: "IMAGE_OF", direction: IN, properties: "ImageOfProperties")
# 	structureKey: String!
# 	url: String!
# }

# interface ImageOfProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type Infra {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	isDeleted: Boolean!
# 	name: String!
# 	parentOfClassifications: [Classification!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfSystemConfigs: [System_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfTypes: [Types!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfWareHouses: [WareHouseMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# }

# type JointSpace {
# 	id: Int
# 	labels: [String]
# 	architecturalCode: String!
# 	architecturalName: String!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	className: String!
# 	code: String!
# 	createdAt: DateTime!
# 	description: String!
# 	grossArea: [String]!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	jointEndDate: String!
# 	jointSpaceTitle: String!
# 	jointStartDate: String!
# 	key: String!
# 	name: String!
# 	netArea: [String]!
# 	nodeKeys: [String]
# 	nodeType: String!
# 	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
# 	roomTag: [String]!
# 	tag: [String]!
# 	updatedAt: DateTime
# 	usableHeight: [String]!
# 	usageBySpaceUsageTypes: [SpaceUsageType!]! @relationship(type: "USAGE_BY", direction: OUT, properties: "UsageByProperties")
# }

# type JointSpace_Config {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	name: String!
# 	nodesCanDelete: Boolean!
# 	realm: String!
# 	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type JointSpaces {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# }

# type Language_Config {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	name: String!
# 	nodesCanDelete: Boolean!
# 	realm: String!
# 	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# interface ManufacturedByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type OmniClass11 {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentCode: String!
# 	realm: String!
# }

# type OmniClass11_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type OmniClass11_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type OmniClass13 {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentCode: String!
# 	realm: String!
# }

# type OmniClass13_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type OmniClass13_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type OmniClass34 {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	parentCode: String!
# 	realm: String!
# }

# type OmniClass34_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type OmniClass34_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# interface ParentOfProperties @relationshipProperties {
# 	isDeleted: Boolean
# }

# interface ProcessedByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type Root {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	description: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# 	realm: String!
# 	tag: [String]!
# 	updatedAt: DateTime
# }

# type Space {
# 	id: Int
# 	labels: [String]
# 	architecturalCode: String!
# 	architecturalName: String!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	createdAt: DateTime!
# 	createdByContacts: [Contact!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
# 	description: String!
# 	documents: String
# 	externalIdentifier: String
# 	externalObject: String
# 	externalSystem: String
# 	grossArea: Float!
# 	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
# 	imageOfImages: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
# 	images: String
# 	isActive: Boolean!
# 	isBlocked: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	netArea: Float!
# 	nodeType: String!
# 	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
# 	roomTag: [String]!
# 	statusByFacilityStatuses: [FacilityStatus!]! @relationship(type: "STATUS_BY", direction: OUT, properties: "StatusByProperties")
# 	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	tag: [String]!
# 	usableHeight: Float!
# 	usageBySpaceUsageTypes: [SpaceUsageType!]! @relationship(type: "USAGE_BY", direction: OUT, properties: "UsageByProperties")
# }

# type SpaceUsageType {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	jointSpacesUsageBy: [JointSpace!]! @relationship(type: "USAGE_BY", direction: IN, properties: "UsageByProperties")
# 	key: String
# 	language: String!
# 	name: String!
# 	parentCode: String!
# 	realm: String!
# 	spacesUsageBy: [Space!]! @relationship(type: "USAGE_BY", direction: IN, properties: "UsageByProperties")
# }

# type SpaceUsageType_en {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type SpaceUsageType_tr {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	language: String!
# 	name: String!
# 	realm: String!
# }

# type FacilitySpare @node(labels: ["Virtual","Spare"]) {
# 	id: Int
# 	labels: [String]
# 	blocksHasVirtualRelation: [Block!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	blocksStoredIn: [Block!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	buildingsHasVirtualRelation: [Building!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	buildingsStoredIn: [Building!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	category: String
# 	className: String
# 	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	contactsSupplierOf: [Contact!]! @relationship(type: "SUPPLIER_OF", direction: IN, properties: "SupplierOfProperties")
# 	count: Float
# 	createdAt: DateTime!
# 	creatorId: String
# 	deletorId: String
# 	description: String
# 	externalNode: Boolean
# 	floorsHasVirtualRelation: [Floor!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	floorsStoredIn: [Floor!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	isActive: Boolean
# 	isDeleted: Boolean!
# 	key: String!
# 	measurementUnit: String
# 	name: String!
# 	partNumber: String
# 	referenceId: Float!
# 	referenceLabel: [String]!
# 	setNumber: String
# 	spacesHasVirtualRelation: [Space!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	spacesStoredIn: [Space!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	structureName: String
# 	supplier: String
# 	tag: String
# 	tagNumber: String
# 	trId: String!
# 	type: Float
# 	updatedAt: DateTime
# 	url: String
# 	urlType: String
# 	virtualNodeLabels: [String]
# 	virtualPropertyFieldForTargetDatabase: String
# 	wareHousesHasVirtualRelation: [WareHouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	wareHousesStoredIn: [WareHouse!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	spareOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
# }

# interface StatusByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# interface StoredInProperties @relationshipProperties {
# 	amount: String
# 	reserved: String
# 	isDeleted: Boolean!
# 	trId: String
# 	updatedAt: DateTime
# }

# interface SupplierOfProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type FacilitySystem @node(labels: ["Virtual","System"]) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	createdAt: DateTime!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	referenceId: Float!
# 	referenceLabel: [String]!
# 	trId: String!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# 	virtualNodeLabels: [String]!
# 	virtualPropertyFieldForTargetDatabase: String!
# }

# type System_Config {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	createdAt: DateTime
# 	createdBy: String
# 	description: String
# 	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	nodeType: String
# 	parentOfCalendars: [Calendars!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfJointSpaceConfigs: [JointSpace_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfLanguageConfigs: [Language_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfTimeZones: [TimeZones!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfZoneConfigs: [Zone_Config!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	tag: [String]
# 	updatedAt: DateTime
# }

# type TimeZone {
# 	id: Int
# 	labels: [String]
# 	calendarsCalendartimezoneis: [Calendar!]! @relationship(type: "CALENDARTIMEZONEIS", direction: IN)
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	code: String!
# 	default: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	offSet: String!
# 	timeZone: String!
# 	timeZonesParentOf: [TimeZones!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type TimeZones {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	name: String!
# 	nodesCanDelete: Boolean!
# 	parentOfTimeZones: [TimeZone!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }


# type Types {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	createdAt: DateTime
# 	createdBy: String
# 	description: String
# 	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	nodeType: String
# 	parentOfFacilityTypesEns: [FacilityTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	parentOfFacilityTypesTrs: [FacilityTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	realm: String!
# 	tag: [String]
# 	updatedAt: DateTime
# }

# interface UsageByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type FacilityUser @node(labels: ["Virtual","User"]) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	createdAt: DateTime!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	referenceId: String!
# 	referenceLabel: [String]!
# 	trId: String!
# 	type: String!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# 	virtualPropertyField: String!
# 	wareHousesHasVirtualRelation: [WareHouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	wareHousesWarehouseOfficer: [WareHouse!]! @relationship(type: "WAREHOUSE_OFFICER", direction: IN, properties: "WarehouseOfficerProperties")
# }

# type FacilityWorkSpace @node(labels: ["WorkSpace","Virtual"]) {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	createdAt: DateTime!
# 	isDeleted: Boolean!
# 	key: String!
# 	referenceId: String!
# 	referenceLabel: [String]!
# 	updatedAt: DateTime
# 	url: String!
# 	urlType: String!
# }

# type WareHouse {
# 	id: Int
# 	labels: [String] 
# 	area: Float!
# 	authorizedGroupId: [String]!
# 	autorizedGroupApplicationGroups: [ApplicationGroup!]! @relationship(type: "AUTORIZED_GROUP", direction: OUT, properties: "AutorizedGroupProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	className: String!
# 	createdAt: DateTime!
# 	createdBy: String!
# 	deliveredspareofSpares: [FacilitySpare!]! @relationship(type: "DELIVEREDSPAREOF", direction: OUT, properties: "DeliveredspareofProperties")
# 	deliveredspareofResources: [FacilityResource!]! @relationship(type: "DELIVERED_RESOURCE_OF", direction: OUT, properties: "DeliveredspareofProperties")
# 	description: String!
# 	endHour: String!
# 	fifoLifo: String!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	startHour: String!
# 	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	storedInResources: [FacilityResource!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
# 	tag: [String]!
# 	locationType: [String]
# 	type: String!
# 	updatedAt: DateTime
# 	volume: Float!
# 	wareHouseCode: String!
# 	IsABuilding: [Building!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
# 	IsABlock: [Block!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
# 	IsASpace: [Space!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
# 	IsAFloor: [Floor!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
# 	IsAJointSpace: [JointSpace!]! @relationship(type: "IS_A", direction: IN, properties: "IsAProperties")
# 	Images: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ParentOfProperties")
# 	Documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ParentOfProperties")
# 	Location: JSON @cypher(statement: """match (this)-[:IS_A]-(m) RETURN m""", columnName: "m")
# }

# type WareHouseMain {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	createdAt: DateTime
# 	createdBy: String
# 	description: String
# 	parentOfWareHouses: [WareHouse!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String
# 	name: String!
# 	nodeType: String
# 	realm: String!
# 	tag: [String]
# 	updatedAt: DateTime
# }

# interface WarehouseOfficerProperties @relationshipProperties {
# 	isDeleted: Boolean!
# 	trId: String!
# }

# interface WarrantyGuarantorLaborByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# interface WarrantyGuarantorPartsByProperties @relationshipProperties {
# 	isDeleted: Boolean!
# }

# type Zone {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	category: String
# 	className: String!
# 	code: String!
# 	createdAt: DateTime!
# 	description: String!
# 	documents: String
# 	images: String
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeKeys: [String]
# 	nodeType: String!
# 	spaceNames: String!
# 	tag: [String]!
# 	updatedAt: DateTime
# }

# type Zone_Config {
# 	id: Int
# 	labels: [String]
# 	canCopied: Boolean!
# 	canDelete: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	isRoot: Boolean!
# 	key: String
# 	name: String!
# 	nodesCanDelete: Boolean!
# 	realm: String!
# 	systemConfigsParentOf: [System_Config!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }

# type Zones {
# 	id: Int
# 	labels: [String]
# 	canDelete: Boolean!
# 	canDisplay: Boolean!
# 	isActive: Boolean!
# 	isDeleted: Boolean!
# 	key: String!
# 	name: String!
# 	nodeType: String!
# }





# type FacilityResource @node(labels: ["Virtual","Resource"]) {
# 	id: Int
# 	labels: [String]
# 	blocksHasVirtualRelation: [Block!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	blocksStoredIn: [Block!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	buildingsHasVirtualRelation: [Building!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	buildingsStoredIn: [Building!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	canDelete: Boolean!
# 	canDisplay: Boolean
# 	category: String
# 	className: String
# 	contactsHasVirtualRelation: [Contact!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	contactsSupplierOf: [Contact!]! @relationship(type: "SUPPLIER_OF", direction: IN, properties: "SupplierOfProperties")
# 	count: Float
# 	createdAt: DateTime!
# 	creatorId: String
# 	deletorId: String
# 	description: String
# 	externalNode: Boolean
# 	floorsHasVirtualRelation: [Floor!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	floorsStoredIn: [Floor!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	isActive: Boolean
# 	isDeleted: Boolean!
# 	key: String!
# 	measurementUnit: String
# 	name: String!
# 	partNumber: String
# 	referenceId: Float!
# 	referenceLabel: [String]!
# 	setNumber: String
# 	spacesHasVirtualRelation: [Space!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	spacesStoredIn: [Space!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	structureName: String
# 	supplier: String
# 	tag: String
# 	tagNumber: String
# 	trId: String!
# 	type: Float
# 	updatedAt: DateTime
# 	url: String
# 	urlType: String
# 	virtualNodeLabels: [String]
# 	virtualPropertyFieldForTargetDatabase: String
# 	wareHousesHasVirtualRelation: [WareHouse!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
# 	wareHousesStoredIn: [WareHouse!]! @relationship(type: "STORED_IN", direction: IN, properties: "StoredInProperties")
# 	resourceOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
# }

${ContactModuleSchema}
${FacilityModuleSchema}
${ZoneModuleSchema}
${WarehouseModuleSchema}
${ClassificationModuleSchema}
${InfraModuleSchema}
${JointSpaceModuleSchema}
${FloorPlanModuleSchema}
${FacilityOperationsModuleSchema}

`;

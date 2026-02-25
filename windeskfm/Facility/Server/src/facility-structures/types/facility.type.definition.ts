import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

import { RelationName } from 'src/common/const/relation.name.enum';


export const FacilityModuleSchema = `#graphql



interface ClassifiedByProperties @relationshipProperties {
  isDeleted: Boolean
  id:Int
}

interface StatusByProperties @relationshipProperties {
  isDeleted: Boolean
  id:Int
}

interface RelationProperties @relationshipProperties {
  isDeleted: Boolean
  id:Int
}


type Building {
	id: Int
	labels: [String]
	address: String!
	areaMeasurement: Float!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String
	contractor: String!
	createdAt: DateTime!
	description: String!
	externalFacilityIdentifier: String
	externalFacilityObject: String
	externalIdentifier: String
	externalObject: String
	externalSiteIdentifier: String
	externalSiteObject: String
	externalSystem: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeType: String!
	operator: String!
	owner: String!
	phase: String!
	projectDescription: String!
	projectName: String!
	siteDescription: String!
	siteName: String!
	status: String
	tag: [String]!
	updatedOn: String
	documentOfDocuments: [Document!]! @relationship(type: "DOCUMENT_OF", direction: OUT, properties: "DocumentOfProperties")
	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	imageOfImages: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
	statusByFacilityStatuses: [FacilityStatusNode!]! @relationship(type: "STATUS_BY", direction: OUT, properties: "StatusByProperties")
	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	blocksOfBuilding: [Block!]! @relationship(type:"PARENT_OF", direction:OUT, properties:"ParentOfProperties")
	floorsOfBuilding: [Floor!]! @relationship(type:"PARENT_OF", direction:OUT, properties:"ParentOfProperties")
}

type Block {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	description: String
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	code: String!
	nodeType: String!
	tag: [String]
	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	buildingOfBlock: [Building!]! @relationship(type:"PARENT_OF", direction:IN, properties:"ParentOfProperties")
	floorsOfBlocks: [Floor!]! @relationship(type:"PARENT_OF", direction:OUT, properties:"ParentOfProperties")
}


type FacilityStatusNode @node(labels: ["FacilityStatus"]) {
	id: Int
	labels: [String]
	buildingsStatusBy: [Building!]! @relationship(type: "STATUS_BY", direction: IN, properties: "StatusByProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	facilityStatusEnsParentOf: [FacilityStatus_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	facilityStatusTrsParentOf: [FacilityStatus_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
	spacesStatusBy: [Space!]! @relationship(type: "STATUS_BY", direction: IN, properties: "StatusByProperties")
}

type FacilityStatus_en {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityStatuses: [FacilityStatusNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type FacilityStatus_tr {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityStatuses: [FacilityStatusNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}


type FacilityStructure {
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

type FacilityType {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	facilityTypesEnsParentOf: [FacilityTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	facilityTypesTrsParentOf: [FacilityTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isBlocked: Boolean
	isDeleted: Boolean!
	key: String
	name: String!
	nodeType: String!
	parentOfAllowedStructures: [AllowedStructure!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityTypeProperties: [FacilityTypeProperty!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type FacilityTypeProperty {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	dataType: String!
	facilityTypesParentOf: [FacilityType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	index: Float!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	label: String!
	options: [String]!
	placeHolder: String!
	rules: [String]!
	type: String!
}

type FacilityTypes_en {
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
	parentOfFacilityTypes: [FacilityType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	typesParentOf: [TypesNode!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type FacilityTypes_tr {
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
	parentOfFacilityTypes: [FacilityType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	typesParentOf: [TypesNode!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type FacilityZoneTypesNode @node(labels: ["FacilityZoneTypes"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	facilityZoneTypesEnsParentOf: [FacilityZoneTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	facilityZoneTypesTrsParentOf: [FacilityZoneTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
}

type FacilityZoneTypes_en {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityZoneTypes: [FacilityZoneTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type FacilityZoneTypes_tr {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityZoneTypes: [FacilityZoneTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}


type Floor {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	classifiedByFacilityFloorTypes: [FacilityFloorTypesNode!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ClassifiedByProperties")
	code: String
	createdAt: DateTime!
	description: String!
	elevation: String!
	externalIdentifier: String
	externalObject: String
	externalSystem: String
	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	nodeType: String!
	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	tag: [String]!
	buildingOfFloor: [Building!]! @relationship(type:"PARENT_OF", direction:IN, properties:"ParentOfProperties")
	blockOfFloor: [Block!]! @relationship(type:"PARENT_OF", direction:IN, properties:"ParentOfProperties")
	spacesOfFloors: [Space!]! @relationship(type:"PARENT_OF", direction:OUT, properties:"ParentOfProperties")
	
}



type OmniClass11 {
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

type OmniClass11_en {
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

type OmniClass11_tr {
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


type Space {
	id: Int
	labels: [String]
	architecturalCode: String!
	architecturalName: String!
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: String
	createdByContacts: [Contact!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "CreatedByProperties")
	description: String!
	documents: String
	externalIdentifier: String
	externalObject: String
	externalSystem: String
	grossArea: Float
	hasVirtualRelationFaults: [FacilityFault!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationSpares: [FacilitySpare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	imageOfImages: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
	images: String
	isActive: Boolean!
	isBlocked: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	netArea: Float
	nodeType: String!
	processedByFaults: [FacilityFault!]! @relationship(type: "PROCESSED_BY", direction: OUT, properties: "ProcessedByProperties")
	roomTag: [String]!

	blocked: Boolean
	canRent: Boolean
	updatedOn: String

	dividedSpaceInto: [Space!]! @relationship(type: "DIVIDED_INTO", direction: OUT, properties: "RelationProperties")
	mergedSpace: [Space!]! @relationship(type: "MERGEDJS", direction: OUT, properties: "RelationProperties")
	
	
	storedInSpares: [FacilitySpare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "StoredInProperties")
	tag: [String]!
	usableHeight: Float!
	
	floorOfSpace: [Floor!]! @relationship(type:"PARENT_OF", direction:IN, properties:"ParentOfProperties")
	
	statusByFacilityStatuses: [FacilityStatusNode!]! @relationship(type: "STATUS_BY", direction: OUT, properties: "ClassifiedByProperties")
	usageBySpaceUsageTypes: [SpaceUsageType!]! @relationship(type: "USAGE_BY", direction: OUT, properties: "ClassifiedByProperties")
	category: [OmniClass13!]! @relationship(type:"CATEGORY_BY", direction:OUT, properties:"ClassifiedByProperties")
	measurement_brut: [SpaceMeasurmentUnit!]! @relationship(type: "MEASUREMENT_BRUT_BY" , direction:OUT, properties:"ClassifiedByProperties")
	measurement_net: [SpaceMeasurmentUnit!]! @relationship(type:"MEASUREMENT_NET_BY", direction:OUT, properties:"ClassifiedByProperties")
	phoneNumbers: [String]
}


type SpaceMeasurmentUnit {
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

type SpaceUsageType @node(labels: ["spaceusagetype"]){
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean!
	jointSpacesUsageBy: [JointSpace!]! @relationship(type: "USAGE_BY", direction: IN, properties: "UsageByProperties")
	key: String
	language: String!
	name: String!
	parentCode: String!
	realm: String!
	spacesUsageBy: [Space!]! @relationship(type: "USAGE_BY", direction: IN, properties: "UsageByProperties")
}

type SpaceUsageType_en {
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

type SpaceUsageType_tr {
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



type TypesNode @node(labels: ["Types"]) {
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
	parentOfFacilityTypesEns: [FacilityTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFacilityTypesTrs: [FacilityTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	tag: [String]
	updatedAt: DateTime
}


type OmniClass13 {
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

type OmniClass13_en {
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

type OmniClass13_tr {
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

type Image {
	id: Int
	labels: [String]
	buildingsImageOf: [Building!]! @relationship(type: "IMAGE_OF", direction: IN, properties: "ImageOfProperties")
	canDelete: Boolean
	canDisplay: Boolean
	createdAt: DateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	key: String
	main: Boolean
	name: String
	spacesImageOf: [Space!]! @relationship(type: "IMAGE_OF", direction: IN, properties: "ImageOfProperties")
	structureKey: String
	url: String
}

interface ImageOfProperties @relationshipProperties {
	isDeleted: Boolean!
}



type FacilityFault @node(labels: ["Task","Virtual","Fault"]) {
	id: Int
	labels: [String]
	blocksHasVirtualRelation: [Block!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	blocksProcessedBy: [Block!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
	buildingsHasVirtualRelation: [Building!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	buildingsProcessedBy: [Building!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
	canDelete: Boolean!
	createdAt: DateTime!
	floorsHasVirtualRelation: [Floor!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	floorsProcessedBy: [Floor!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
	isDeleted: Boolean!
	jointSpacesProcessedBy: [JointSpace!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
	key: String!
	name: String!
	referenceId: String!
	referenceLabel: [String]!
	spacesHasVirtualRelation: [Space!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	spacesProcessedBy: [Space!]! @relationship(type: "PROCESSED_BY", direction: IN, properties: "ProcessedByProperties")
	trId: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	virtualPropertyFieldForTargetDatabase: String!
}

interface HasVirtualRelationProperties @relationshipProperties {
	isDeleted: Boolean!
	trId: String
}

type FacilityFloorTypesNode @node(labels: ["FacilityFloorTypes"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	facilityFloorTypesEnsParentOf: [FacilityFloorTypes_en!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	facilityFloorTypesTrsParentOf: [FacilityFloorTypes_tr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	floorsClassifiedBy: [Floor!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	language: String!
	name: String!
}

type FacilityFloorTypes_en {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityFloorTypes: [FacilityFloorTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type FacilityFloorTypes_tr {
	id: Int
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	classificationsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	parentOfFacilityFloorTypes: [FacilityFloorTypesNode!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}


type Document {
	id: Int
	labels: [String]
	buildingsDocumentOf: [Building!]! @relationship(type: "DOCUMENT_OF", direction: IN, properties: "DocumentOfProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	createdBy: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	structureKey: String!
	type: String!
	url: String!
}

interface DocumentOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface ClassifiedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

type AllowedStructure {
	id: Int
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	facilityTypesParentOf: [FacilityType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
}

interface ProcessedByProperties @relationshipProperties {
	isDeleted: Boolean!
}

interface ParentOfProperties @relationshipProperties {
	id: Int
	isDeleted: Boolean
}


type FacilitySpare @node(labels: ["Virtual","Spare"]) {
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
	spareOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")	
}

type FacilityWorkSpace @node(labels: ["WorkSpace","Virtual"]) {
	id: Int
	labels: [String]
	canDelete: Boolean!
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	referenceId: String!
	referenceLabel: [String]!
	updatedAt: DateTime
	url: String!
	urlType: String!
}

 type StickerTemplate {
    uid: ID @id @unique
	name: String
    templateSchema: String
    BackgroundImage: Image @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
	isDeleted: Boolean
	Images: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
	}
 `;

export default FacilityModuleSchema;

/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum SuperSet {
    Spare = "Spare",
    Component = "Component",
    Resource = "Resource",
    All = "All"
}

export enum OrderBy {
    ASC = "ASC",
    DESC = "DESC"
}

export enum WareHouseEnum {
    Virtual_Warehouse = "Virtual_Warehouse",
    Vehicle_Warehouse = "Vehicle_Warehouse",
    Physical_Warehouse = "Physical_Warehouse"
}

export enum FifoLifo {
    FIFO = "FIFO",
    LIFO = "LIFO"
}

export interface ResourceAddToWareHouseInput {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    structure?: Nullable<StructureTypeInput>;
    count?: Nullable<number>;
    supplier?: Nullable<string>;
    externalNode?: Nullable<boolean>;
}

export interface CreateSpareInput {
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    count?: Nullable<number>;
    category?: Nullable<string>;
    supplier?: Nullable<string>;
    setNumber?: Nullable<string>;
    partNumber?: Nullable<string>;
    tagNumber?: Nullable<string>;
    documents?: Nullable<string>;
    images?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    parentId?: Nullable<string>;
    structure?: Nullable<StructureTypeInput>;
}

export interface StructureTypeInput {
    id?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface UpdateSpareInput {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    category?: Nullable<string>;
    setNumber?: Nullable<string>;
    partNumber?: Nullable<string>;
    tagNumber?: Nullable<string>;
    documents?: Nullable<string>;
    images?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    trId?: Nullable<string>;
}

export interface SpareAddToWareHouseInput {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    structure?: Nullable<StructureTypeInput>;
    count?: Nullable<number>;
    supplier?: Nullable<string>;
    externalNode?: Nullable<boolean>;
}

export interface TypeWhereProperties {
    superSet?: Nullable<SuperSet>;
    searchString?: Nullable<string>;
}

export interface TypeOptionProperties {
    page: string;
    limit: string;
    orderBy?: Nullable<OrderBy>;
    orderByColumn?: Nullable<string>;
    withSpare?: Nullable<boolean>;
}

export interface Component {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    count: number;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    tagNumber?: Nullable<string>;
    entegrasyonID?: Nullable<string>;
    serialNumber?: Nullable<string>;
    barCode?: Nullable<string>;
    ComponentType: Type[];
    LocatedInFacilityStructures: AssetFacilityStructure[];
    assetIdentifier?: Nullable<string>;
    installationDate?: Nullable<string>;
    warrantyDurationLabor?: Nullable<number>;
    warrantyDurationParts?: Nullable<number>;
    warrantyStartDate?: Nullable<string>;
    serialNo?: Nullable<string>;
    tag?: Nullable<string[]>;
    isDesigoComponent?: Nullable<boolean>;
    warrantyDurationUnitByDurationUnits: DurationUnit[];
    createdByContacts: ContactVirtual[];
}

export interface StickerTemplate {
    uid?: Nullable<string>;
    name?: Nullable<string>;
    templateSchema?: Nullable<string>;
    BackgroundImage?: Nullable<Image>;
    isDeleted?: Nullable<boolean>;
    Images: Image[];
}

export interface Image {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    url?: Nullable<string>;
}

export interface WareHouseVirtual {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    virtualPropertyFieldForTargetDatabase?: Nullable<string>;
    storedInResourceHasVirtual: Resource[];
    storedInSpareHasVirtual: Spare[];
}

export interface Resource {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    count: number;
    createdAt: DateTime;
    description: string;
    externalNode: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    partNumber?: Nullable<string>;
    setNumber?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    tagNumber?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    resourceClassification: ResourceType[];
    resourceHasVirtual: WareHouseVirtual[];
    storedInResourceHasVirtual: WareHouseVirtual[];
    classifiedBySpareTypes: SpareType[];
    creatorId: string;
    deletorId: string;
    hasVirtualRelationContacts: ContactVirtual[];
    hasVirtualRelationFacilityStructures: AssetFacilityStructure[];
    hasVirtualRelationWareHouses: AssetWarehouse[];
    storedInFacilityStructures: AssetWarehouse[];
    supplier: string;
    supplierOfContacts: ContactVirtual[];
    trId: string;
    assetType: Type[];
    measurementUnitByMeasurementUnits: MeasurementUnit[];
}

export interface ResourceType {
    id?: Nullable<number>;
    labels: string[];
    code: string;
    canDisplay: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
}

export interface SpareTypeTr {
    id?: Nullable<number>;
    labels: string[];
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    childs: SpareType[];
    realm: string;
}

export interface SpareTypeEn {
    id?: Nullable<number>;
    labels: string[];
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    childs: SpareType[];
    realm: string;
}

export interface Spare {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    count: number;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    partNumber?: Nullable<string>;
    setNumber?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    tagNumber?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    spareTypeMain: Type[];
    spareClassification: SpareType[];
    spareHasVirtual: WareHouseVirtual[];
    storedInSpareHasVirtual: WareHouseVirtual[];
    nodeMainProperties?: Nullable<NodeMainProperties>;
    spareProperties?: Nullable<SpareProperties>;
}

export interface SpareType {
    id?: Nullable<number>;
    labels: string[];
    code: string;
    canDisplay: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfEn: SpareTypeEn[];
    parentOfTr: SpareTypeTr[];
    className?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    sparesClassifiedBy: AssetSpare[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface Asset {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface AssetType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    typesAssetTypeBy: Type[];
}

export interface AssetType_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface AssetType_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface BlockHeader {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    description: string;
    documentNo: string;
    etNumber: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    orderDate: string;
    orderType: string;
    requesterName: string;
    requesting: string;
    status: string;
    tag: Nullable<string>[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
}

export interface BlockHeaderMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    name: string;
    realm: string;
}

export interface BlockMaterial {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    description: string;
    headerText: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    materialId: string;
    name: string;
    quantity: number;
    return?: Nullable<string>;
    status: string;
    stock: number;
    storage: string;
    tag: Nullable<string>[];
    trId: string;
    type: string;
    type_code: string;
    updatedAt?: Nullable<DateTime>;
}

export interface BrandModel {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className?: Nullable<string>;
    code: string;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentCode?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    typesBrandBy: Type[];
    typesTypeClassifiedBy: Type[];
    updatedAt?: Nullable<DateTime>;
}

export interface BrandModel_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface BrandModel_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface Classification {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface AssetServerImage {
    canDisplay?: Nullable<boolean>;
    description?: Nullable<string>;
    main?: Nullable<boolean>;
    className?: Nullable<string>;
    isActive?: Nullable<boolean>;
    url?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    componentKey?: Nullable<string>;
    key?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
}

export interface AssetServerDocument {
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    className?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    type?: Nullable<string>;
    isActive?: Nullable<boolean>;
    componentKey?: Nullable<string>;
    url?: Nullable<string>;
    key?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
}

export interface ConsumptionHeader {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    consumptionReason: string;
    createdAt: DateTime;
    description: string;
    documentNo: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    orderDate: string;
    status: string;
    tag: Nullable<string>[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
    workOrderNo: string;
}

export interface ConsumptionHeaderMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    name: string;
    realm: string;
}

export interface Contact {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    componentsCreatedBy: AssetServerComponent[];
    componentsHasVirtualRelation: AssetServerComponent[];
    componentsWarrantyGuarantorLaborBy: AssetServerComponent[];
    componentsWarrantyGuarantorPartsBy: AssetServerComponent[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    sparesHasVirtualRelation: AssetSpare[];
    sparesSupplierOf: AssetSpare[];
    systemsCreatedBy: AssetSystem[];
    trId: string;
    type: string;
    typesCreatedBy: Type[];
    typesHasVirtualRelation: Type[];
    typesManufacturedBy: Type[];
    typesWarrantyGuarantorLaborBy: Type[];
    typesWarrantyGuarantorPartsBy: Type[];
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyField: string;
}

export interface CostCenter {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface CostCenter_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface CostCenter_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface Domest_c {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface Domest_c_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface DurationUnit {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    componentsClassifiedBy: AssetServerComponent[];
    componentsWarrantyDurationUnitBy: AssetServerComponent[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    typesDurationUnitBy: Type[];
    typesWarrantyDurationUnitBy: Type[];
}

export interface DurationUnit_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface DurationUnit_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface AssetFacilityStructure {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    class?: Nullable<string>;
    componentsHasVirtualRelation: AssetServerComponent[];
    componentsLocatedIn: AssetServerComponent[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId?: Nullable<string>;
    referenceLabel: Nullable<string>[];
    sparesHasVirtualRelation: AssetSpare[];
    sparesStoredIn: AssetSpare[];
    trId: string;
    type: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyField: string;
}

export interface Fault {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    componentsHasVirtualRelation: AssetServerComponent[];
    componentsProcessedBy: AssetServerComponent[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyFieldForTargetDatabase: string;
}

export interface HeadersNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    name: string;
    realm: string;
}

export interface Infra {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isDeleted: boolean;
    name: string;
    nodeType: string;
    realm: string;
}

export interface Language_Config {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    name: string;
    nodesCanDelete: boolean;
    realm: string;
}

export interface MaterialGroup {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
}

export interface MaterialGroup_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface MaterialGroup_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface MeasurementUnit {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    measurementUnitTrsParentOf: MeasurementUnit_tr[];
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    typesMeasurementUnitBy: Type[];
    updatedAt?: Nullable<DateTime>;
}

export interface MeasurementUnit_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface MeasurementUnit_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    parentOfMeasurementUnits: MeasurementUnit[];
    realm: string;
}

export interface OmniClass21 {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentCode: string;
    realm: string;
    systemsClassifiedBy: AssetSystem[];
}

export interface OmniClass21_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface OmniClass21_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface OmniClass23 {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className?: Nullable<string>;
    code: string;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentCode?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    typesClassifiedBy: Type[];
    updatedAt?: Nullable<DateTime>;
}

export interface OmniClass23_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface OmniClass23_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface OrderId {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface OrderId_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface PaymentRequestsNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface PurchasingGroup {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
}

export interface PurchasingGroup_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface ResourceType_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface ResourceType_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
}

export interface ResourcesMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isActive: boolean;
    isDeleted: boolean;
    name: string;
    realm: string;
}

export interface Root {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface Sat {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface SatHeader {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    approving: string;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    description: string;
    documentNo: string;
    etNumber?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    orderDate: string;
    orderTime: string;
    orderType: string;
    requesterName: string;
    requesting: string;
    status: string;
    tag: Nullable<string>[];
    topic: string;
    trId: string;
    updatedAt?: Nullable<DateTime>;
}

export interface SatHeaderMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    name: string;
    realm: string;
}

export interface SatMaterial {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    accountAssignment: string;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    materialId: string;
    name: string;
    preqItem: string;
    preqPrice: number;
    quantity: number;
    shortText: string;
    status: string;
    tag: Nullable<string>[];
    trId: string;
    type: string;
    type_code: string;
    updatedAt?: Nullable<DateTime>;
}

export interface Service {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    classifiedByServiceCategories: ServiceCategoriesNode[];
    createdAt: DateTime;
    currency: string;
    description: string;
    externalNode: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    materialGroupCode: string;
    name: string;
    plant: string;
    purchaseGroupCode: string;
    serviceType: string;
    tag: string;
    trId: string;
    unit: string;
    updatedAt?: Nullable<DateTime>;
}

export interface ServiceCategoriesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    parentCode: string;
    servicesClassifiedBy: Service[];
}

export interface ServiceCategories_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface ServiceCategories_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface ServiceTypesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
}

export interface ServiceTypes_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface ServiceTypes_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface ServiceMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    name: string;
    realm: string;
}

export interface AssetWarehouse {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    class?: Nullable<string>;
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    sparesHasVirtualRelation: AssetSpare[];
    resourcesHasVirtualRelation: Resource[];
    sparesStoredIn: AssetSpare[];
    resourcesStoredIn: Resource[];
    trId: string;
    type: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyField: string;
}

export interface AssetSpare {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    classifiedBySpareTypes: SpareType[];
    count: number;
    createdAt: DateTime;
    creatorId: string;
    deletorId: string;
    description: string;
    externalNode: boolean;
    hasVirtualRelationContacts: Contact[];
    hasVirtualRelationFacilityStructures: AssetFacilityStructure[];
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    partNumber: string;
    setNumber: string;
    storedInFacilityStructures: AssetWarehouse[];
    supplier: string;
    supplierOfContacts: Contact[];
    tag?: Nullable<Nullable<string>[]>;
    tagNumber: string;
    trId: string;
    updatedAt?: Nullable<DateTime>;
}

export interface AssetSystem {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    className: string;
    classifiedByOmniClass21S: OmniClass21[];
    createdAt: DateTime;
    createdByContacts: Contact[];
    description: string;
    documents?: Nullable<string>;
    externalIdentifier: string;
    externalObject: string;
    externalSystem: string;
    images?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    systemOfComponents: AssetServerComponent[];
    tag: Nullable<string>[];
    trId?: Nullable<string>;
    typeOfSystemTypes: Type[];
    updatedOn: string;
}

export interface System_Config {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface AssetSystemMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface Type {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    assetTypeByAssetTypes: AssetType[];
    brandByBrandModels: BrandModel[];
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    classifiedByOmniClass23S: OmniClass23[];
    createdAt: DateTime;
    createdByContacts: Contact[];
    description: string;
    durationUnitByDurationUnits: DurationUnit[];
    expectedLife: number;
    externalNode: boolean;
    hasVirtualRelationContacts: Contact[];
    hasVirtualRelationType2S: Type2[];
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    manufacturedByContacts: Contact[];
    measurementUnitByMeasurementUnits: MeasurementUnit[];
    modelNo: string;
    modelReference: string;
    name: string;
    nominalHeight: number;
    nominalLength: number;
    nominalWidth: number;
    replacementCost: number;
    superSet: string;
    systemsTypeOfSystem: AssetSystem[];
    components: AssetServerComponent[];
    tag: Nullable<string>[];
    trId: string;
    typeClassifiedByBrandModels: BrandModel[];
    typeClassifiedByTypeClassifications: TypeClassification[];
    updatedAt?: Nullable<DateTime>;
    warrantyDurationLabor: number;
    warrantyDurationParts: number;
    warrantyDurationUnitByDurationUnits: DurationUnit[];
    warrantyGuarantorLaborByContacts: Contact[];
    warrantyGuarantorPartsByContacts: Contact[];
    wdRelationType2S: Type2[];
    properties?: Nullable<TypeProperties>;
    materials?: Nullable<Nullable<Material>[]>;
    measurementUnit?: Nullable<MeasurmentUnit>;
}

export interface Type2 {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: number;
    referenceLabel: Nullable<string>[];
    typesHasVirtualRelation: Type[];
    typesWdRelation: Type[];
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualNodeLabels: Nullable<string>[];
    virtualPropertyFieldForTargetDatabase: string;
}

export interface TypeClassification {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className?: Nullable<string>;
    code: string;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    parentCode?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    typesTypeClassifiedBy: Type[];
    updatedAt?: Nullable<DateTime>;
}

export interface TypeClassification_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface TypeClassification_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
}

export interface TypesParent {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface _Sipari_ {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    language: string;
    name: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface _Sipari__tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface AssetServerComponent {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    assetIdentifier: string;
    barCode: string;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    classifiedByDurationUnits: DurationUnit[];
    createdAt: DateTime;
    createdByContacts: ContactVirtual[];
    description: string;
    documents: AssetServerDocument[];
    externalNode: boolean;
    hasVirtualRelationContacts: ContactVirtual[];
    hasVirtualRelationFacilityStructures: AssetFacilityStructure[];
    hasVirtualRelationFaults: Fault[];
    images: AssetServerImage[];
    installationDate: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    locatedInFacilityStructures: AssetFacilityStructure[];
    name: string;
    parentId?: Nullable<string>;
    processedByFaults: Fault[];
    serialNo?: Nullable<string>;
    systemsSystemOf: AssetSystem[];
    tag: Nullable<string>[];
    tagNumber: string;
    trId: string;
    type?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    warrantyDurationLabor: number;
    warrantyDurationParts: number;
    warrantyDurationUnitByDurationUnits: DurationUnit[];
    warrantyGuarantorLaborByContacts: ContactVirtual[];
    warrantyGuarantorPartsByContacts: ContactVirtual[];
    warrantyStartDate: string;
}

export interface ContactVirtual {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    componentsCreatedBy: AssetServerComponent[];
    componentsHasVirtualRelation: AssetServerComponent[];
    componentsWarrantyGuarantorLaborBy: AssetServerComponent[];
    componentsWarrantyGuarantorPartsBy: AssetServerComponent[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    sparesHasVirtualRelation: AssetSpare[];
    sparesSupplierOf: AssetSpare[];
    systemsCreatedBy: AssetSystem[];
    trId: string;
    type: string;
    typesCreatedBy: Type[];
    typesHasVirtualRelation: Type[];
    typesManufacturedBy: Type[];
    typesWarrantyGuarantorLaborBy: Type[];
    typesWarrantyGuarantorPartsBy: Type[];
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyField: string;
}

export interface IMutation {
    resourceAddToWareHouse(resourceAddToWareHouseInput: ResourceAddToWareHouseInput): Nullable<string> | Promise<Nullable<string>>;
    createSpare(createSpareInput: CreateSpareInput): Nullable<Spare> | Promise<Nullable<Spare>>;
    multiCreateSpare(createSparesInput: Nullable<CreateSpareInput>[]): Nullable<Nullable<Spare>[]> | Promise<Nullable<Nullable<Spare>[]>>;
    updateSpare(updateSpareInput: UpdateSpareInput): Nullable<Spare> | Promise<Nullable<Spare>>;
    spareAddToWareHouse(spareAddToWareHouseInput: SpareAddToWareHouseInput): Nullable<string> | Promise<Nullable<string>>;
}

export interface IQuery {
    types(options?: Nullable<TypeOptionProperties>, where?: Nullable<TypeWhereProperties>): Nullable<Nullable<Type>[]> | Promise<Nullable<Nullable<Type>[]>>;
}

export interface NodeMainProperties {
    key?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    updatedAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
}

export interface SpareProperties {
    count?: Nullable<number>;
    type?: Nullable<string>;
    category?: Nullable<string>;
    supplier?: Nullable<string>;
    setNumber?: Nullable<string>;
    partNumber?: Nullable<string>;
    tagNumber?: Nullable<string>;
    documents?: Nullable<string>;
    images?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    parentId?: Nullable<string>;
    structureTypeId?: Nullable<string>;
    structureTypeLabel?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
}

export interface MeasurmentUnit {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<MeasurmentUnitProperties>;
}

export interface MeasurmentUnitProperties {
    code?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
}

export interface TypeProperties {
    nominalLength?: Nullable<IntOrString>;
    modelReference?: Nullable<IntOrString>;
    color?: Nullable<string>;
    documents?: Nullable<string>;
    expectedLife?: Nullable<IntOrString>;
    replacementCost?: Nullable<IntOrString>;
    description?: Nullable<string>;
    className?: Nullable<Type>;
    sustainabilityPerformance?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    accessibilityPerformance?: Nullable<string>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    features?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    nominalWidth?: Nullable<IntOrString>;
    isDeleted?: Nullable<boolean>;
    warranty?: Nullable<string>;
    warrantyDurationLabor?: Nullable<IntOrString>;
    finish?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    id?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    canDisplay?: Nullable<boolean>;
    warrantyDurationParts?: Nullable<IntOrString>;
    images?: Nullable<string>;
    superSet?: Nullable<string>;
    shape?: Nullable<string>;
    nominalHeight?: Nullable<IntOrString>;
    modelNo?: Nullable<IntOrString>;
    size?: Nullable<string>;
    material?: Nullable<string>;
    codePerformance?: Nullable<string>;
    name?: Nullable<string>;
    constituents?: Nullable<string>;
    needsWarehouseApproval?: Nullable<boolean>;
}

export interface Material {
    id?: Nullable<string>;
    labels?: Nullable<string[]>;
    properties?: Nullable<MaterialProperties>;
    wareHouses?: Nullable<Nullable<WareHouse>[]>;
}

export interface MaterialProperties {
    name?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    description?: Nullable<string>;
    trId?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    count?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
    createdAt?: Nullable<DateTime>;
    type?: Nullable<string>;
    measurementUnit?: Nullable<string>;
    referenceId?: Nullable<string>;
}

export interface WareHouseProperties {
    name?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    description?: Nullable<string>;
    endHour?: Nullable<string>;
    startHour?: Nullable<string>;
    createdBy?: Nullable<string>;
    fifoLifo?: Nullable<string>;
    structureType?: Nullable<string>;
    className?: Nullable<string>;
    trId?: Nullable<string>;
    tag?: Nullable<string[]>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    width?: Nullable<number>;
    length?: Nullable<number>;
    height?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
    createdAt?: Nullable<DateTime>;
    type?: Nullable<string>;
    userReferenceId?: Nullable<string>;
    wareHouseCode?: Nullable<string>;
}

export interface WareHouse {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    properties?: Nullable<WareHouseProperties>;
    relationships?: Nullable<Nullable<WareHouseRelationShip>[]>;
}

export interface WareHouseRelationShip {
    amount?: Nullable<number>;
    type?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    updatedAt?: Nullable<DateTime>;
}

export type IntOrString = any;
export type DateTime = any;
type Nullable<T> = T | null;

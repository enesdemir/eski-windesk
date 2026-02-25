
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum WareHouseEnum {
    Virtual_Warehouse = "Virtual_Warehouse",
    Vehicle_Warehouse = "Vehicle_Warehouse",
    Physical_Warehouse = "Physical_Warehouse"
}

export enum FifoLifo {
    FIFO = "FIFO",
    LIFO = "LIFO"
}

export interface TransactionInput {
    transactionId?: Nullable<string>;
    transactionType?: Nullable<string>;
}

export interface SpaceInput {
    canRent?: Nullable<boolean>;
    category?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    code?: Nullable<string>;
    measurementBrut?: Nullable<string>;
    measurementNet?: Nullable<string>;
    grossArea?: Nullable<number>;
    netArea?: Nullable<number>;
    usage?: Nullable<string>;
    status?: Nullable<string>;
    architecturalName?: Nullable<string>;
    nodeType?: Nullable<string>;
    architecturalCode?: Nullable<string>;
    description?: Nullable<string>;
    roomTag?: Nullable<Nullable<string>[]>;
    blocked?: Nullable<boolean>;
    transactionInput?: Nullable<TransactionInput>;
    oldCode?: Nullable<string>;
}

export interface FloorInput {
    code?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    nodeType?: Nullable<string>;
    elevation?: Nullable<number>;
    height?: Nullable<number>;
    category?: Nullable<string>;
}

export interface BlockInput {
    code?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    nodeType?: Nullable<string>;
}

export interface BuildingInput {
    code?: Nullable<string>;
    name?: Nullable<string>;
    projectName?: Nullable<Nullable<string>[]>;
    projectDescription?: Nullable<string>;
    phase?: Nullable<string>;
    category?: Nullable<string>;
    areaMeasurement?: Nullable<number>;
    address?: Nullable<string>;
    status?: Nullable<string>;
    owner?: Nullable<string>;
    operator?: Nullable<string>;
    contractor?: Nullable<string>;
    handoverDate?: Nullable<string>;
    operationStartDate?: Nullable<string>;
    warrantyExpireDate?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    nodeType?: Nullable<string>;
    siteDescription?: Nullable<string>;
    siteName?: Nullable<string>;
}

export interface FacilityStructureInput {
    header?: Nullable<string>;
    transactionInput?: Nullable<TransactionInput>;
    spaceInput?: Nullable<SpaceInput>;
    floorInput?: Nullable<FloorInput>;
    blockInput?: Nullable<BlockInput>;
    buildingInput?: Nullable<BuildingInput>;
}

export interface SpaceBlockDivideInput {
    spaceNo: string;
    spaceCode: string;
    spaceName?: Nullable<Nullable<string>[]>;
    facilityStructureInput?: Nullable<FacilityStructureInput>;
}

export interface CreateMappedSpaceInput {
    planSpaceId: string;
    spaceId: string;
    coordinates: string;
    sqft: number;
}

export interface DeleteMappedSpaceInput {
    id: string;
}

export interface CreateWareHouseInput {
    description?: Nullable<string>;
    name?: Nullable<string>;
    authorizedGroupId?: Nullable<Nullable<string>[]>;
    wareHouseCode?: Nullable<string>;
    startHour?: Nullable<string>;
    endHour?: Nullable<string>;
    fifoLifo?: Nullable<FifoLifo>;
    tag?: Nullable<Nullable<string>[]>;
    wareHouseId?: Nullable<number>;
    height?: Nullable<number>;
    width?: Nullable<number>;
    length?: Nullable<number>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    type?: Nullable<WareHouseEnum>;
    Location?: Nullable<LocationInputType>;
}

export interface LocationInputType {
    label?: Nullable<Nullable<string>[]>;
    id?: Nullable<string>;
}

export interface UpdateWareHouseInput {
    id?: Nullable<string>;
    payload?: Nullable<CreateWareHouseInput>;
}

export interface IMutation {
    createMappedSpace(createMappedSpaceInput: CreateMappedSpaceInput): MapFloorPlanResult | Promise<MapFloorPlanResult>;
    deleteMappedSpace(deleteMappedSpaceInput: DeleteMappedSpaceInput): MapFloorPlanResult | Promise<MapFloorPlanResult>;
    createWareHouse(createWareHouseInput: CreateWareHouseInput): WareHouse | Promise<WareHouse>;
    updateWareHouse(updateWareHouseInput: UpdateWareHouseInput): Nullable<WareHouse> | Promise<Nullable<WareHouse>>;
    deleteWareHouse(id: string): Message | Promise<Message>;
}

export interface MapFloorPlanResult {
    name?: Nullable<string>;
}

export interface Classification {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    infrasParentOf: Infra[];
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    parentOfFacilityDocTypesEns: FacilityDocTypes_en[];
    parentOfFacilityDocTypesTrs: FacilityDocTypes_tr[];
    parentOfFacilityFloorTypesEns: FacilityFloorTypes_en[];
    parentOfFacilityFloorTypesTrs: FacilityFloorTypes_tr[];
    parentOfFacilityStatusEns: FacilityStatus_en[];
    parentOfFacilityStatusTrs: FacilityStatus_tr[];
    parentOfFacilityZoneTypesEns: FacilityZoneTypes_en[];
    parentOfFacilityZoneTypesTrs: FacilityZoneTypes_tr[];
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface FacilityDocTypesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    facilityDocTypesEnsParentOf: FacilityDocTypes_en[];
    facilityDocTypesTrsParentOf: FacilityDocTypes_tr[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
}

export interface FacilityDocTypes_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityDocTypes: FacilityDocTypesNode[];
    realm: string;
}

export interface FacilityDocTypes_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityDocTypes: FacilityDocTypesNode[];
    realm: string;
}

export interface Contact {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    company: string;
    country: string;
    createdAt: DateTime;
    createdBy?: Nullable<string>;
    department: string;
    description?: Nullable<string>;
    email: string;
    externalIdentifier?: Nullable<string>;
    externalObject?: Nullable<string>;
    externalSystem?: Nullable<string>;
    familyName: string;
    formTypeId?: Nullable<string>;
    givenName?: Nullable<string>;
    hasVirtualRelationComponents: FacilityComponent[];
    hasVirtualRelationSpares: FacilitySpare[];
    hasVirtualRelationSystems: FacilitySystem[];
    hasVirtualRelationTypes: FacilityType[];
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    manufacturedByTypes: FacilityType[];
    name?: Nullable<string>;
    organizationCode: string;
    phone: string;
    postalBox: string;
    postalCode: string;
    spacesCreatedBy: Space[];
    stateRegion: string;
    street: string;
    supplierOfSpares: FacilitySpare[];
    tag: Nullable<string>[];
    town: string;
    updatedAt?: Nullable<DateTime>;
    warrantyGuarantorLaborByComponents: FacilityComponent[];
    warrantyGuarantorLaborByTypes: FacilityType[];
    warrantyGuarantorPartsByComponents: FacilityComponent[];
    warrantyGuarantorPartsByTypes: FacilityType[];
    classifiedByContact_en: OmniClass34_en[];
    classifiedByContact_tr: OmniClass34_tr[];
}

export interface ContactMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    createdBy: string;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    parentOfContacts: Contact[];
}

export interface OmniClass34 {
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
}

export interface OmniClass34_en {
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

export interface OmniClass34_tr {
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

export interface FacilityComponent {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    contactsHasVirtualRelation: Contact[];
    contactsWarrantyGuarantorLaborBy: Contact[];
    contactsWarrantyGuarantorPartsBy: Contact[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: number;
    referenceLabel: Nullable<string>[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualNodeLabels?: Nullable<Nullable<string>[]>;
    virtualPropertyFieldForTargetDatabase: string;
}

export interface FacilitySystem {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    contactsHasVirtualRelation: Contact[];
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: number;
    referenceLabel: Nullable<string>[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualNodeLabels: Nullable<string>[];
    virtualPropertyFieldForTargetDatabase: string;
}

export interface ComponentVirtual {
    id?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
    tagNumber?: Nullable<string>;
    key?: Nullable<string>;
    isDesigoComponent: boolean;
}

export interface FacilityOperationsMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    createdBy: string;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    parentOfFacilityOperations: FacilityOperation[];
}

export interface FacilityOperation {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    formTypeId?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name?: Nullable<string>;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    operation_type: string;
    isDone: boolean;
    facilityOperationsMain: FacilityOperationsMain;
    alarmSuppression: AlarmSuppression;
}

export interface AlarmSuppression {
    id: string;
    kind: string;
    cmd: boolean;
}

export interface DivideOperation {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    formTypeId?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name?: Nullable<string>;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    operation_type: string;
    isDone: boolean;
    isComponentsChanged: boolean;
    divided_space_code: string;
    new_space_codes: string[];
    facilityOperationsMain: FacilityOperationsMain;
    changedComponents: ComponentVirtual[];
}

export interface Building {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    address: string;
    areaMeasurement: number;
    canDelete: boolean;
    canDisplay: boolean;
    code?: Nullable<string>;
    contractor: string;
    createdAt: DateTime;
    description: string;
    externalFacilityIdentifier?: Nullable<string>;
    externalFacilityObject?: Nullable<string>;
    externalIdentifier?: Nullable<string>;
    externalObject?: Nullable<string>;
    externalSiteIdentifier?: Nullable<string>;
    externalSiteObject?: Nullable<string>;
    externalSystem?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    operator: string;
    owner: string;
    phase: string;
    projectDescription: string;
    projectName: string;
    siteDescription: string;
    siteName: string;
    status?: Nullable<string>;
    tag: Nullable<string>[];
    updatedOn?: Nullable<string>;
    documentOfDocuments: Document[];
    hasVirtualRelationFaults: FacilityFault[];
    hasVirtualRelationSpares: FacilitySpare[];
    imageOfImages: Image[];
    processedByFaults: FacilityFault[];
    statusByFacilityStatuses: FacilityStatusNode[];
    storedInSpares: FacilitySpare[];
    blocksOfBuilding: Block[];
    floorsOfBuilding: Floor[];
}

export interface Block {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    description?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    code: string;
    nodeType: string;
    tag?: Nullable<Nullable<string>[]>;
    hasVirtualRelationFaults: FacilityFault[];
    hasVirtualRelationSpares: FacilitySpare[];
    processedByFaults: FacilityFault[];
    storedInSpares: FacilitySpare[];
    buildingOfBlock: Building[];
    floorsOfBlocks: Floor[];
}

export interface FacilityStatusNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    buildingsStatusBy: Building[];
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    facilityStatusEnsParentOf: FacilityStatus_en[];
    facilityStatusTrsParentOf: FacilityStatus_tr[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    spacesStatusBy: Space[];
}

export interface FacilityStatus_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityStatuses: FacilityStatusNode[];
    realm: string;
}

export interface FacilityStatus_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityStatuses: FacilityStatusNode[];
    realm: string;
}

export interface FacilityStructure {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    createdBy: string;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface FacilityType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    facilityTypesEnsParentOf: FacilityTypes_en[];
    facilityTypesTrsParentOf: FacilityTypes_tr[];
    isActive: boolean;
    isBlocked?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType: string;
    parentOfAllowedStructures: AllowedStructure[];
    parentOfFacilityTypeProperties: FacilityTypeProperty[];
}

export interface FacilityTypeProperty {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    dataType: string;
    facilityTypesParentOf: FacilityType[];
    index: number;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    label: string;
    options: Nullable<string>[];
    placeHolder: string;
    rules: Nullable<string>[];
    type: string;
}

export interface FacilityTypes_en {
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
    parentOfFacilityTypes: FacilityType[];
    realm: string;
    typesParentOf: TypesNode[];
}

export interface FacilityTypes_tr {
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
    parentOfFacilityTypes: FacilityType[];
    realm: string;
    typesParentOf: TypesNode[];
}

export interface FacilityZoneTypesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    facilityZoneTypesEnsParentOf: FacilityZoneTypes_en[];
    facilityZoneTypesTrsParentOf: FacilityZoneTypes_tr[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
}

export interface FacilityZoneTypes_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityZoneTypes: FacilityZoneTypesNode[];
    realm: string;
}

export interface FacilityZoneTypes_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityZoneTypes: FacilityZoneTypesNode[];
    realm: string;
}

export interface Floor {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    classifiedByFacilityFloorTypes: FacilityFloorTypesNode[];
    code?: Nullable<string>;
    createdAt: DateTime;
    description: string;
    elevation: string;
    externalIdentifier?: Nullable<string>;
    externalObject?: Nullable<string>;
    externalSystem?: Nullable<string>;
    hasVirtualRelationFaults: FacilityFault[];
    hasVirtualRelationSpares: FacilitySpare[];
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    processedByFaults: FacilityFault[];
    storedInSpares: FacilitySpare[];
    tag: Nullable<string>[];
    buildingOfFloor: Building[];
    blockOfFloor: Block[];
    spacesOfFloors: Space[];
}

export interface OmniClass11 {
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
}

export interface OmniClass11_en {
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

export interface OmniClass11_tr {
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

export interface Space {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    architecturalCode: string;
    architecturalName: string;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt?: Nullable<string>;
    createdByContacts: Contact[];
    description: string;
    documents?: Nullable<string>;
    externalIdentifier?: Nullable<string>;
    externalObject?: Nullable<string>;
    externalSystem?: Nullable<string>;
    grossArea?: Nullable<number>;
    hasVirtualRelationFaults: FacilityFault[];
    hasVirtualRelationSpares: FacilitySpare[];
    imageOfImages: Image[];
    images?: Nullable<string>;
    isActive: boolean;
    isBlocked: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    netArea?: Nullable<number>;
    nodeType: string;
    processedByFaults: FacilityFault[];
    roomTag: Nullable<string>[];
    blocked?: Nullable<boolean>;
    canRent?: Nullable<boolean>;
    updatedOn?: Nullable<string>;
    dividedSpaceInto: Space[];
    mergedSpace: Space[];
    storedInSpares: FacilitySpare[];
    tag: Nullable<string>[];
    usableHeight: number;
    floorOfSpace: Floor[];
    statusByFacilityStatuses: FacilityStatusNode[];
    usageBySpaceUsageTypes: SpaceUsageType[];
    category: OmniClass13[];
    measurement_brut: SpaceMeasurmentUnit[];
    measurement_net: SpaceMeasurmentUnit[];
    phoneNumbers?: Nullable<Nullable<string>[]>;
}

export interface SpaceMeasurmentUnit {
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
}

export interface SpaceUsageType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted: boolean;
    jointSpacesUsageBy: JointSpace[];
    key?: Nullable<string>;
    language: string;
    name: string;
    parentCode: string;
    realm: string;
    spacesUsageBy: Space[];
}

export interface SpaceUsageType_en {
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

export interface SpaceUsageType_tr {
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

export interface TypesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    infrasParentOf: Infra[];
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    parentOfFacilityTypesEns: FacilityTypes_en[];
    parentOfFacilityTypesTrs: FacilityTypes_tr[];
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface OmniClass13 {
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
}

export interface OmniClass13_en {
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

export interface OmniClass13_tr {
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

export interface Image {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    buildingsImageOf: Building[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    main?: Nullable<boolean>;
    name?: Nullable<string>;
    spacesImageOf: Space[];
    structureKey?: Nullable<string>;
    url?: Nullable<string>;
}

export interface FacilityFault {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    blocksHasVirtualRelation: Block[];
    blocksProcessedBy: Block[];
    buildingsHasVirtualRelation: Building[];
    buildingsProcessedBy: Building[];
    canDelete: boolean;
    createdAt: DateTime;
    floorsHasVirtualRelation: Floor[];
    floorsProcessedBy: Floor[];
    isDeleted: boolean;
    jointSpacesProcessedBy: JointSpace[];
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    spacesHasVirtualRelation: Space[];
    spacesProcessedBy: Space[];
    trId: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyFieldForTargetDatabase: string;
}

export interface FacilityFloorTypesNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    facilityFloorTypesEnsParentOf: FacilityFloorTypes_en[];
    facilityFloorTypesTrsParentOf: FacilityFloorTypes_tr[];
    floorsClassifiedBy: Floor[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
}

export interface FacilityFloorTypes_en {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityFloorTypes: FacilityFloorTypesNode[];
    realm: string;
}

export interface FacilityFloorTypes_tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    classificationsParentOf: Classification[];
    isActive: boolean;
    isDeleted: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    parentOfFacilityFloorTypes: FacilityFloorTypesNode[];
    realm: string;
}

export interface Document {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    buildingsDocumentOf: Building[];
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    createdBy: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    structureKey: string;
    type: string;
    url: string;
}

export interface AllowedStructure {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    facilityTypesParentOf: FacilityType[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
}

export interface FacilitySpare {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    blocksHasVirtualRelation: Block[];
    blocksStoredIn: Block[];
    buildingsHasVirtualRelation: Building[];
    buildingsStoredIn: Building[];
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    category?: Nullable<string>;
    className?: Nullable<string>;
    contactsHasVirtualRelation: Contact[];
    contactsSupplierOf: Contact[];
    count?: Nullable<number>;
    createdAt: DateTime;
    creatorId?: Nullable<string>;
    deletorId?: Nullable<string>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    floorsHasVirtualRelation: Floor[];
    floorsStoredIn: Floor[];
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key: string;
    measurementUnit?: Nullable<string>;
    name: string;
    partNumber?: Nullable<string>;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    setNumber?: Nullable<string>;
    spacesHasVirtualRelation: Space[];
    spacesStoredIn: Space[];
    structureName?: Nullable<string>;
    supplier?: Nullable<string>;
    tag?: Nullable<string>;
    tagNumber?: Nullable<string>;
    trId: string;
    type?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    virtualNodeLabels?: Nullable<Nullable<string>[]>;
    virtualPropertyFieldForTargetDatabase?: Nullable<string>;
    wareHousesHasVirtualRelation: WareHouse[];
    wareHousesStoredIn: WareHouse[];
    spareOriginal?: Nullable<JSON>;
}

export interface FacilityWorkSpace {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
}

export interface StickerTemplate {
    uid?: Nullable<string>;
    name?: Nullable<string>;
    templateSchema?: Nullable<string>;
    BackgroundImage?: Nullable<Image>;
    isDeleted?: Nullable<boolean>;
    Images: Image[];
}

export interface FloorPlan {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted: boolean;
    createdAt: DateTime;
    updatedAt?: Nullable<DateTime>;
    planSpaceId: string;
    mappedSpaces: MappedSpace[];
}

export interface MappedSpace {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted: boolean;
    createdAt: DateTime;
    updatedAt?: Nullable<DateTime>;
    coordinates: string;
    sqft: number;
    space: Space;
    floorPlan: FloorPlan;
}

export interface JWT {
    roles: string[];
}

export interface Root {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: DateTime;
    createdBy: string;
    description: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
    realm: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface Infra {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isDeleted: boolean;
    name: string;
    parentOfClassifications: Classification[];
    parentOfSystemConfigs: System_Config[];
    parentOfTypes: TypesNode[];
    parentOfWareHouses: WareHouseMain[];
    realm: string;
}

export interface System_Config {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    infrasParentOf: Infra[];
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    parentOfCalendars: CalendarsMain[];
    parentOfJointSpaceConfigs: JointSpace_Config[];
    parentOfLanguageConfigs: Language_Config[];
    parentOfTimeZones: TimeZonesMain[];
    parentOfZoneConfigs: Zone_Config[];
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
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
    systemConfigsParentOf: System_Config[];
}

export interface JointSpace_Config {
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
    systemConfigsParentOf: System_Config[];
}

export interface TimeZone {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    calendarsCalendartimezoneis: Calendar[];
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    default: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    offSet: string;
    timeZone: string;
    timeZonesParentOf: TimeZonesMain[];
}

export interface TimeZonesMain {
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
    parentOfTimeZones: TimeZone[];
    realm: string;
    systemConfigsParentOf: System_Config[];
}

export interface Calendar {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    calendarsParentOf: CalendarsMain[];
    calendartimezoneisTimeZones: TimeZone[];
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    default: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    offDays: string;
}

export interface CalendarsMain {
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
    parentOfCalendars: Calendar[];
    realm: string;
    systemConfigsParentOf: System_Config[];
}

export interface JointSpacesMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
}

export interface JointSpace {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    architecturalCode: string;
    architecturalName: string;
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    grossArea: Nullable<string>[];
    isActive: boolean;
    isDeleted: boolean;
    jointEndDate: string;
    jointSpaceTitle: string;
    jointStartDate: string;
    key: string;
    name: string;
    netArea: Nullable<string>[];
    nodeKeys?: Nullable<Nullable<string>[]>;
    nodeType: string;
    processedByFaults: FacilityFault[];
    roomTag: Nullable<string>[];
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    usableHeight: Nullable<string>[];
    usageBySpaceUsageTypes: SpaceUsageType[];
}

export interface WareHouse {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    area: number;
    authorizedGroupId: Nullable<string>[];
    autorizedGroupApplicationGroups: ApplicationGroup[];
    canDelete: boolean;
    canDisplay: boolean;
    className: string;
    createdAt: DateTime;
    createdBy: string;
    deliveredspareofSpares: FacilitySpare[];
    deliveredResourcesOf: FacilityResource[];
    description: string;
    endHour: string;
    fifoLifo: string;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    startHour: string;
    storedInSpares: FacilitySpare[];
    storedInResources: FacilityResource[];
    tag: Nullable<string>[];
    locationType?: Nullable<Nullable<string>[]>;
    type: string;
    updatedAt?: Nullable<DateTime>;
    volume: number;
    wareHouseCode: string;
    IsABuilding: Building[];
    IsABlock: Block[];
    IsASpace: Space[];
    IsAFloor: Floor[];
    IsAJointSpace: JointSpace[];
    Images: Image[];
    Documents: Document[];
    Location?: Nullable<JSON>;
    properties?: Nullable<WareHouseProperties>;
    materials?: Nullable<Nullable<Material>[]>;
    location?: Nullable<WareHouseLocation>;
}

export interface WareHouseMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    createdBy?: Nullable<string>;
    description?: Nullable<string>;
    parentOfWareHouses: WareHouse[];
    infrasParentOf: Infra[];
    isActive: boolean;
    isDeleted: boolean;
    key?: Nullable<string>;
    name: string;
    nodeType?: Nullable<string>;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface FacilityUser {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    name: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    trId: string;
    type: string;
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    virtualPropertyField: string;
    wareHousesHasVirtualRelation: WareHouse[];
    wareHousesWarehouseOfficer: WareHouse[];
}

export interface ApplicationGroup {
    canDelete: boolean;
    createdAt: DateTime;
    isDeleted: boolean;
    key: string;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
    url: string;
    urlType: string;
    wareHousesAutorizedGroup: WareHouse[];
}

export interface FacilityResource {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    blocksHasVirtualRelation: Block[];
    blocksStoredIn: Block[];
    buildingsHasVirtualRelation: Building[];
    buildingsStoredIn: Building[];
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    category?: Nullable<string>;
    className?: Nullable<string>;
    contactsHasVirtualRelation: Contact[];
    contactsSupplierOf: Contact[];
    count?: Nullable<number>;
    createdAt: DateTime;
    creatorId?: Nullable<string>;
    deletorId?: Nullable<string>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    floorsHasVirtualRelation: Floor[];
    floorsStoredIn: Floor[];
    isActive?: Nullable<boolean>;
    isDeleted: boolean;
    key: string;
    measurementUnit?: Nullable<string>;
    name: string;
    partNumber?: Nullable<string>;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    setNumber?: Nullable<string>;
    spacesHasVirtualRelation: Space[];
    spacesStoredIn: Space[];
    structureName?: Nullable<string>;
    supplier?: Nullable<string>;
    tag?: Nullable<string>;
    tagNumber?: Nullable<string>;
    trId: string;
    type?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    virtualNodeLabels?: Nullable<Nullable<string>[]>;
    virtualPropertyFieldForTargetDatabase?: Nullable<string>;
    wareHousesHasVirtualRelation: WareHouse[];
    wareHousesStoredIn: WareHouse[];
    resourceOriginal?: Nullable<JSON>;
}

export interface Zone {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    category?: Nullable<string>;
    className: string;
    code: string;
    createdAt: DateTime;
    description: string;
    documents?: Nullable<string>;
    images?: Nullable<string>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeKeys?: Nullable<Nullable<string>[]>;
    nodeType: string;
    spaceNames: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<DateTime>;
}

export interface Zone_Config {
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
    systemConfigsParentOf: System_Config[];
}

export interface ZonesMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    nodeType: string;
}

export interface IQuery {
    wareHouses(): Nullable<WareHouse[]> | Promise<Nullable<WareHouse[]>>;
    wareHouse(id: number): Nullable<WareHouse> | Promise<Nullable<WareHouse>>;
}

export interface WareHouseLocation {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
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
    location?: Nullable<WareHouseLocation>;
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
    id?: Nullable<number>;
    key?: Nullable<string>;
}

export interface Material {
    id?: Nullable<string>;
    labels?: Nullable<string[]>;
    properties?: Nullable<MaterialProperties>;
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

export interface Message {
    status?: Nullable<number>;
    message?: Nullable<string>;
}

export type JSON = any;
export type DateTime = any;
type Nullable<T> = T | null;

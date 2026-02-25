
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export interface CreateAlarmSettingInput {
    emailFlag?: Nullable<boolean>;
    smsFlag?: Nullable<boolean>;
    notificationFlag?: Nullable<boolean>;
    thresholdType?: Nullable<string>;
    emailUserUids?: Nullable<Nullable<string>[]>;
    smsUserUids?: Nullable<Nullable<string>[]>;
    notificationUserUids?: Nullable<Nullable<string>[]>;
    StockThresholdUID?: Nullable<string>;
}

export interface TestInput {
    assetReferenceId?: Nullable<string>;
    warehouseUid?: Nullable<string>;
    amount?: Nullable<string>;
}

export interface CreateWarehouseInput {
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    type?: Nullable<string>;
    status?: Nullable<boolean>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    openingTime?: Nullable<string>;
    closingTime?: Nullable<string>;
    requestType?: Nullable<string>;
    spaceKey?: Nullable<string>;
    usersUID?: Nullable<Nullable<string>[]>;
}

export interface UpdateWarehouseInput {
    warehouseUid?: Nullable<string>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    type?: Nullable<string>;
    status?: Nullable<boolean>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    openingTime?: Nullable<string>;
    closingTime?: Nullable<string>;
    requestType?: Nullable<string>;
    spaceKey?: Nullable<string>;
    usersUID?: Nullable<Nullable<string>[]>;
}

export interface DeleteWarehouseInput {
    warehouseUid?: Nullable<string>;
}

export interface WarehouseOperationInput {
    operationType?: Nullable<string>;
    warehouseUid?: Nullable<string>;
    assets?: Nullable<Nullable<AssetInput>[]>;
    toWarehouseUid?: Nullable<string>;
    fromWarehouseUid?: Nullable<string>;
    operationDate?: Nullable<LocalDateTime>;
    deliveryReason?: Nullable<string>;
    documentNo?: Nullable<string>;
    deliveryNoteNo?: Nullable<string>;
    purchaseRequestNo?: Nullable<string>;
    inventoryCountSlipNo?: Nullable<string>;
    delivererReferenceId?: Nullable<string>;
    deliveredByReferenceId?: Nullable<string>;
    supplierCompanyUID?: Nullable<string>;
    scrapReason?: Nullable<string>;
    spaceKey?: Nullable<string>;
    description?: Nullable<string>;
    documents?: Nullable<Nullable<DocumentInput>[]>;
}

export interface DocumentInput {
    documentUrl?: Nullable<string>;
    documentName?: Nullable<string>;
    documentType?: Nullable<string>;
}

export interface AssetInput {
    assetKey?: Nullable<string>;
    quantity?: Nullable<number>;
    assetType?: Nullable<string>;
    LOT?: Nullable<string>;
    serialNumber?: Nullable<string>;
    expireDate?: Nullable<LocalDateTime>;
    assetName?: Nullable<string>;
}

export interface StockThresholdInput {
    min?: Nullable<number>;
    max?: Nullable<number>;
    critic?: Nullable<number>;
    alarm?: Nullable<boolean>;
    warehouseUid?: Nullable<string>;
    assetReferenceId?: Nullable<string>;
}

export interface IMutation {
    createAlarmSetting(input?: Nullable<CreateAlarmSettingInput>): Nullable<CreateAlarmSettingResponse> | Promise<Nullable<CreateAlarmSettingResponse>>;
    warehouseOperation(input?: Nullable<WarehouseOperationInput>): Nullable<CreateWarehouseResponse> | Promise<Nullable<CreateWarehouseResponse>>;
    createWarehouse(input?: Nullable<CreateWarehouseInput>): Nullable<CreateWarehouseResponse> | Promise<Nullable<CreateWarehouseResponse>>;
    updateWarehouse(input?: Nullable<UpdateWarehouseInput>): Nullable<UpdateWarehouseResponse> | Promise<Nullable<UpdateWarehouseResponse>>;
    deleteWarehouse(input?: Nullable<DeleteWarehouseInput>): Nullable<DeleteWarehouseResponse> | Promise<Nullable<DeleteWarehouseResponse>>;
    StockThreshold(input?: Nullable<StockThresholdInput>): Nullable<StockThresholdResponse> | Promise<Nullable<StockThresholdResponse>>;
}

export interface CreateAlarmSettingResponse {
    data?: Nullable<CreateAlarmSettingInputResponse>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
    success?: Nullable<boolean>;
}

export interface CreateAlarmSettingInputResponse {
    emailFlag?: Nullable<boolean>;
    smsFlag?: Nullable<boolean>;
    notificationFlag?: Nullable<boolean>;
    thresholdType?: Nullable<string>;
    emailUserUids?: Nullable<Nullable<string>[]>;
    smsUserUids?: Nullable<Nullable<string>[]>;
    notificationUserUids?: Nullable<Nullable<string>[]>;
    StockThresholdUID?: Nullable<string>;
}

export interface CreateWarehouseResponse {
    data?: Nullable<GeneralWarehouseInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface UpdateWarehouseResponse {
    data?: Nullable<GeneralWarehouseInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface DeleteWarehouseResponse {
    data?: Nullable<GeneralWarehouseInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface GeneralWarehouseInputResponse {
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    type?: Nullable<string>;
    status?: Nullable<boolean>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    openingTime?: Nullable<string>;
    closingTime?: Nullable<string>;
    requestType?: Nullable<string>;
    spaceKey?: Nullable<string>;
}

export interface StockThresholdResponse {
    data?: Nullable<StockThresholdInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface StockThresholdInputResponse {
    min?: Nullable<number>;
    max?: Nullable<number>;
    critic?: Nullable<number>;
    alarm?: Nullable<boolean>;
    WarehouseUid?: Nullable<string>;
    AssetUid?: Nullable<string>;
}

export interface IQuery {
    dummy(): Nullable<string> | Promise<Nullable<string>>;
}

export interface JWT {
    roles?: Nullable<Nullable<string>[]>;
}

export interface Warehouse {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    type?: Nullable<string>;
    status?: Nullable<boolean>;
    area?: Nullable<number>;
    volume?: Nullable<number>;
    openingTime?: Nullable<string>;
    closingTime?: Nullable<string>;
    description?: Nullable<string>;
    requestType?: Nullable<string>;
    Space?: Nullable<Nullable<VirtualSpace>[]>;
    Users?: Nullable<Nullable<VirtualUser>[]>;
    Assets?: Nullable<Nullable<VirtualAsset>[]>;
    WarehouseOperation?: Nullable<Nullable<WarehouseOperation>[]>;
    StockThreshold?: Nullable<Nullable<StockThreshold>[]>;
}

export interface VirtualSpace {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    referenceId?: Nullable<string>;
    Warehouse?: Nullable<Nullable<Warehouse>[]>;
    WarehouseOperation?: Nullable<Nullable<WarehouseOperation>[]>;
    Assets?: Nullable<Nullable<VirtualAsset>[]>;
}

export interface VirtualUser {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    referenceId?: Nullable<string>;
    Warehouse?: Nullable<Nullable<Warehouse>[]>;
    WarehouseOperation?: Nullable<Nullable<WarehouseOperation>[]>;
    Assets?: Nullable<Nullable<VirtualAsset>[]>;
}

export interface VirtualAsset {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    referenceId?: Nullable<string>;
    amount?: Nullable<number>;
    LOT?: Nullable<string>;
    expireDate?: Nullable<LocalDateTime>;
    type?: Nullable<string>;
    serialNumber?: Nullable<string>;
    Warehouse?: Nullable<Nullable<Warehouse>[]>;
    StockThreshold?: Nullable<Nullable<StockThreshold>[]>;
    Users?: Nullable<Nullable<VirtualUser>[]>;
    Spaces?: Nullable<Nullable<VirtualSpace>[]>;
}

export interface WarehouseOperation {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    assetReferenceId?: Nullable<string>;
    assetType?: Nullable<string>;
    assetLOT?: Nullable<string>;
    assetSerialNumber?: Nullable<string>;
    assetExpiredDate?: Nullable<LocalDateTime>;
    amount?: Nullable<number>;
    description?: Nullable<string>;
    name?: Nullable<string>;
    tagNumber?: Nullable<string>;
    isActive?: Nullable<boolean>;
    type?: Nullable<string>;
    barCode?: Nullable<string>;
    unit?: Nullable<string>;
    operationDate?: Nullable<LocalDateTime>;
    operationType?: Nullable<string>;
    warehouseUid?: Nullable<string>;
    fromWarehouseUid?: Nullable<string>;
    toWarehouseUid?: Nullable<string>;
    deliveryReason?: Nullable<string>;
    documentNo?: Nullable<string>;
    deliveryNoteNo?: Nullable<string>;
    purchaseRequestNo?: Nullable<string>;
    inventoryCountSlipNo?: Nullable<string>;
    delivererReferenceId?: Nullable<string>;
    deliveredByReferenceId?: Nullable<string>;
    spaceReferenceId?: Nullable<string>;
    supplierCompanyUID?: Nullable<string>;
    scrapReason?: Nullable<string>;
    Warehouse?: Nullable<Nullable<Warehouse>[]>;
    Users?: Nullable<Nullable<VirtualUser>[]>;
    Spaces?: Nullable<Nullable<VirtualSpace>[]>;
    Documents?: Nullable<Nullable<Document>[]>;
}

export interface StockThreshold {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    min?: Nullable<number>;
    max?: Nullable<number>;
    critic?: Nullable<number>;
    alarm?: Nullable<boolean>;
    Warehouse?: Nullable<Nullable<Warehouse>[]>;
    Assets?: Nullable<Nullable<VirtualAsset>[]>;
    AlarmSettings?: Nullable<Nullable<AlarmSetting>[]>;
}

export interface Document {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    url?: Nullable<string>;
    name?: Nullable<string>;
}

export interface AlarmSetting {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    emailFlag?: Nullable<boolean>;
    smsFlag?: Nullable<boolean>;
    notificationFlag?: Nullable<boolean>;
    thresholdType?: Nullable<string>;
    emailUserUids?: Nullable<Nullable<string>[]>;
    smsUserUids?: Nullable<Nullable<string>[]>;
    notificationUserUids?: Nullable<Nullable<string>[]>;
    StockThreshold?: Nullable<Nullable<StockThreshold>[]>;
}

export type LocalDateTime = any;
export type DateTime = any;
export type JSON = any;
type Nullable<T> = T | null;

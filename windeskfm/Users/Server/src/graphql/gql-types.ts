
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum AccessType {
    MOBILE = "MOBILE",
    WEB = "WEB",
    BOTH = "BOTH"
}

export enum LandingPage {
    DASHBOARD = "DASHBOARD",
    TASKLIST = "TASKLIST",
    TIMELINE = "TIMELINE",
    CALENDAR = "CALENDAR"
}

export enum ContainerType {
    WorkSpace = "WorkSpace",
    Folder = "Folder",
    Project = "Project"
}

export interface CreateActivationInput {
    userId: string;
    customer: string;
    customerStage: string;
    phoneNumber: string;
}

export interface VerifyActivationInput {
    hash: string;
}

export interface UserInput {
    loginAt?: Nullable<Date>;
    logoutAt?: Nullable<Date>;
    landingPage?: Nullable<LandingPage>;
    username?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    timeZone?: Nullable<string>;
    language?: Nullable<string>;
    dateFormat?: Nullable<string>;
    company?: Nullable<string>;
    phone?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    emailVerified?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isExternal?: Nullable<boolean>;
    accessType?: Nullable<AccessType>;
    gender?: Nullable<string>;
    isUpdPasswordEnabled?: Nullable<boolean>;
    isUpdUserLocaleEnabled?: Nullable<boolean>;
    isUpdProfileEnabled?: Nullable<boolean>;
    isVerifyEmailEnabled?: Nullable<boolean>;
    isConfigureOTPEnabled?: Nullable<boolean>;
    isLogoutEnabled?: Nullable<boolean>;
    newAttributes?: Nullable<Nullable<Attribute>[]>;
    newPassword?: Nullable<string>;
    isTemporary?: Nullable<boolean>;
    pid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    employeeCategoryStr?: Nullable<string>;
    imageUrl?: Nullable<string>;
    isSystemUser?: Nullable<boolean>;
    workSpaces?: Nullable<Nullable<WorkSpace>[]>;
    employeeType?: Nullable<string>;
}

export interface LoginInput {
    username?: Nullable<string>;
    password?: Nullable<string>;
    firebaseToken?: Nullable<string>;
}

export interface Attribute {
    key?: Nullable<string>;
    value?: Nullable<string>;
}

export interface SupersetResourceInput {
    id?: Nullable<string>;
    type?: Nullable<string>;
    uid?: Nullable<string>;
}

export interface UserContainerGroupsInput {
    containerId?: Nullable<string>;
    containerType?: Nullable<ContainerType>;
    userId?: Nullable<string>;
}

export interface GetSupersetTokenInput {
    resources?: Nullable<Nullable<SupersetResourceInput>[]>;
}

export interface EmployeeInput {
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<string[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    pid: string;
    pidOrder?: Nullable<number>;
}

export interface WorkSpace {
    workSpaceId?: Nullable<string>;
    requestTypes?: Nullable<Nullable<RequestType>[]>;
}

export interface RequestType {
    id?: Nullable<Nullable<string>[]>;
    code?: Nullable<string>;
    language?: Nullable<string>;
}

export interface IMutation {
    createActivation(input: CreateActivationInput): Nullable<CreateActivationResponse> | Promise<Nullable<CreateActivationResponse>>;
    verifyActivation(input: VerifyActivationInput): Nullable<VerifyActivationResponse> | Promise<Nullable<VerifyActivationResponse>>;
    invalidateActivation(uid: string): Nullable<InvalidateActivationResponse> | Promise<Nullable<InvalidateActivationResponse>>;
    employeeCreate(employeeInput: EmployeeInput): Nullable<Nullable<Employee>[]> | Promise<Nullable<Nullable<Employee>[]>>;
    UpdateUserDetails(userId?: Nullable<string>, updateUserInput?: Nullable<UserInput>): User | Promise<User>;
    DeleteUserSession(sessionId?: Nullable<string>): Nullable<UserSessions> | Promise<Nullable<UserSessions>>;
    ImpersonateUser(uid?: Nullable<string>): Nullable<Void> | Promise<Nullable<Void>>;
    AddUser(addUserInput?: Nullable<UserInput>): User | Promise<User>;
    Login(loginInput?: Nullable<LoginInput>): Nullable<LoginCredentials> | Promise<Nullable<LoginCredentials>>;
    AddEmployeeVirtual(addEmployeeInput?: Nullable<EmployeeInput>): Employee | Promise<Employee>;
}

export interface CreateActivationResponse {
    data?: Nullable<ActivationKeyResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface VerifyActivationResponse {
    data?: Nullable<VerificationResult>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface InvalidateActivationResponse {
    data?: Nullable<ActivationKeyResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface ActivationKeyResponse {
    uid?: Nullable<string>;
    hash?: Nullable<string>;
    customer?: Nullable<string>;
    customerStage?: Nullable<string>;
    expiresAt?: Nullable<DateTime>;
    isUsed?: Nullable<boolean>;
    phoneNumber?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
}

export interface VerificationResult {
    key?: Nullable<ActivationKeyResponse>;
    user?: Nullable<UserResponse>;
    environmentConfig?: Nullable<EnvironmentConfig>;
}

export interface UserResponse {
    uid?: Nullable<string>;
    username?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
}

export interface EnvironmentConfig {
    name?: Nullable<string>;
    apiUrl?: Nullable<string>;
    settings?: Nullable<JSON>;
}

export interface IQuery {
    getEmployeeCategory(code?: Nullable<string>): Nullable<Nullable<EmployeeCategory>[]> | Promise<Nullable<Nullable<EmployeeCategory>[]>>;
    getPid(employeeCategory?: Nullable<string>): Nullable<string> | Promise<Nullable<string>>;
    userInventory(): Nullable<Inventory> | Promise<Nullable<Inventory>>;
    userInventoryForResource(): Nullable<InventoryForResource> | Promise<Nullable<InventoryForResource>>;
    FindAll(): Nullable<Nullable<Role>[]> | Promise<Nullable<Nullable<Role>[]>>;
    User(uid?: Nullable<string>): Nullable<User> | Promise<Nullable<User>>;
    GetUserContainerGroups(userContainerGroupsInput?: Nullable<UserContainerGroupsInput>): Nullable<Nullable<Groups>[]> | Promise<Nullable<Nullable<Groups>[]>>;
    UserSessions(uid?: Nullable<string>): Nullable<Nullable<UserSessions>[]> | Promise<Nullable<Nullable<UserSessions>[]>>;
    UserAttributes(uid?: Nullable<string>): Nullable<UserAttributes> | Promise<Nullable<UserAttributes>>;
    GetSupersetToken(getSupersetTokenInput?: Nullable<GetSupersetTokenInput>): Nullable<SupersetLoginResponse> | Promise<Nullable<SupersetLoginResponse>>;
}

export interface HasVirtualRelationProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ResourceInventoriesStoredInRelationship {
    isDeleted?: Nullable<boolean>;
    updatedAt?: Nullable<DateTime>;
    amount?: Nullable<number>;
}

export interface SpareInventoriesStoredInRelationship {
    isDeleted?: Nullable<boolean>;
    updatedAt?: Nullable<DateTime>;
    amount?: Nullable<number>;
}

export interface Resource {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    category?: Nullable<string>;
    className?: Nullable<string>;
    count?: Nullable<number>;
    createdAt?: Nullable<DateTime>;
    creatorId?: Nullable<string>;
    deletorId?: Nullable<string>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    inventoriesHasVirtualRelation?: Nullable<Nullable<Inventory>[]>;
    inventoriesStoredIn?: Nullable<Nullable<Inventory>[]>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    measurementUnit?: Nullable<string>;
    name?: Nullable<string>;
    partNumber?: Nullable<string>;
    referenceId?: Nullable<number>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    setNumber?: Nullable<string>;
    structureName?: Nullable<string>;
    supplier?: Nullable<string>;
    tag?: Nullable<string>;
    tagNumber?: Nullable<string>;
    trId?: Nullable<string>;
    type?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
}

export interface Spare {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    category?: Nullable<string>;
    className?: Nullable<string>;
    count?: Nullable<number>;
    createdAt?: Nullable<DateTime>;
    creatorId?: Nullable<string>;
    deletorId?: Nullable<string>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    inventoriesHasVirtualRelation?: Nullable<Nullable<Inventory>[]>;
    inventoriesStoredIn?: Nullable<Nullable<Inventory>[]>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    measurementUnit?: Nullable<string>;
    name?: Nullable<string>;
    partNumber?: Nullable<string>;
    referenceId?: Nullable<number>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    setNumber?: Nullable<string>;
    structureName?: Nullable<string>;
    supplier?: Nullable<string>;
    tag?: Nullable<string>;
    tagNumber?: Nullable<string>;
    trId?: Nullable<string>;
    type?: Nullable<number>;
    updatedAt?: Nullable<DateTime>;
}

export interface Inventory {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    hasVirtualRelationSpares?: Nullable<Nullable<Spare>[]>;
    hasVirtualRelationResources?: Nullable<Nullable<Resource>[]>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    storedInSpares?: Nullable<Nullable<Spare>[]>;
    storedInResources?: Nullable<Nullable<Resource>[]>;
    storedInMaterials?: Nullable<Nullable<Material>[]>;
    id?: Nullable<number>;
    properties?: Nullable<InventoryProperties>;
    materials?: Nullable<Nullable<Material>[]>;
}

export interface Material {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<MaterialProperties>;
    type?: Nullable<Type>;
    inventoryStoredInRelationShip?: Nullable<InventoryStoredInRelationShip>;
}

export interface ParentOfProperties {
    isDeleted?: Nullable<boolean>;
    uid?: Nullable<string>;
}

export interface ClassifiedByProperties {
    isDeleted?: Nullable<boolean>;
    uid?: Nullable<string>;
}

export interface Classification {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    defaultRoles?: Nullable<Nullable<string>[]>;
}

export interface EmployeeCategoryMain {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    defaultRoles?: Nullable<Nullable<string>[]>;
    parentOfEmployeeCategoryMain?: Nullable<Classification>;
    employeeCategoriesTr?: Nullable<Nullable<EmployeeCategoryTr>[]>;
    employeeCategoriesEn?: Nullable<Nullable<EmployeeCategoryEn>[]>;
}

export interface EmployeeCategoryTr {
    uid?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    defaultRoles?: Nullable<Nullable<string>[]>;
    parentOfEmployeeCategoryTr?: Nullable<EmployeeCategoryMain>;
    employeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface EmployeeCategoryEn {
    uid?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    defaultRoles?: Nullable<Nullable<string>[]>;
    parentOfEmployeeCategoryEn?: Nullable<EmployeeCategoryMain>;
    employeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface EmployeeCategoryAr {
    uid?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    defaultRoles?: Nullable<Nullable<string>[]>;
    parentOfEmployeeCategoryAr?: Nullable<EmployeeCategoryMain>;
    employeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface EmployeeCategory {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    selectable?: Nullable<boolean>;
    defaultRoles?: Nullable<Nullable<string>[]>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trParentOfEmployeeCategory?: Nullable<EmployeeCategoryTr>;
    enParentOfEmployeeCategory?: Nullable<EmployeeCategoryEn>;
    arParentOfEmployeeCategory?: Nullable<EmployeeCategoryAr>;
    subEmployeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
    mainEmployeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
    employeeCategoryFirstLevel?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface CompositeRoleRelationProperties {
    isDeleted?: Nullable<boolean>;
}

export interface HasMemberProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ParentOfPropertiesWithId {
    isDeleted?: Nullable<boolean>;
    userId?: Nullable<string>;
}

export interface ActivationKeyProperties {
    isDeleted?: Nullable<boolean>;
    updatedAt?: Nullable<DateTime>;
}

export interface ActivationKey {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    updatedAt?: Nullable<DateTime>;
    hash?: Nullable<string>;
    customer?: Nullable<string>;
    customerStage?: Nullable<string>;
    expiresAt?: Nullable<DateTime>;
    isUsed?: Nullable<boolean>;
    phoneNumber?: Nullable<string>;
    user?: Nullable<Nullable<User>[]>;
}

export interface User {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    updatedAt?: Nullable<DateTime>;
    email?: Nullable<string>;
    firstName?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    pid?: Nullable<string>;
    lastName?: Nullable<string>;
    referenceId?: Nullable<string>;
    username?: Nullable<string>;
    company?: Nullable<string>;
    phone?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    usersParentOf?: Nullable<Nullable<UsersMain>[]>;
    inventory?: Nullable<Nullable<Inventory>[]>;
    image?: Nullable<Nullable<Image>[]>;
    employeCatergories?: Nullable<Nullable<EmployeeCategory>[]>;
    employee?: Nullable<Nullable<Employee>[]>;
    isSystemUser?: Nullable<boolean>;
    workSpaces?: Nullable<Nullable<VirtualWorkSpace>[]>;
    activationKeys?: Nullable<Nullable<ActivationKey>[]>;
    isGroupAdmin?: Nullable<boolean>;
    requestTypeCodesByWorkSpace?: Nullable<Nullable<string>[]>;
    requestTypeCodesOfAllUsersByWorkSpace?: Nullable<JSON>;
    workStatu?: Nullable<string>;
    compositeRoles?: Nullable<Nullable<CompositeRole>[]>;
    properties?: Nullable<UserProperties>;
}

export interface WorkSpaceMain {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    workSpaces?: Nullable<Nullable<VirtualWorkSpace>[]>;
}

export interface RequestTypeMain {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    requestTypes?: Nullable<Nullable<VirtualRequestType>[]>;
}

export interface VirtualWorkSpace {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    requestTypes?: Nullable<Nullable<VirtualRequestType>[]>;
    workSpaceMain?: Nullable<WorkSpaceMain>;
    filteredUsers?: Nullable<Nullable<User>[]>;
}

export interface VirtualRequestType {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    language?: Nullable<string>;
    referenceCode?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    workSpaces?: Nullable<Nullable<VirtualWorkSpace>[]>;
    requestTypeMain?: Nullable<RequestTypeMain>;
}

export interface UserSummary {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    email?: Nullable<string>;
    firstName?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    lastName?: Nullable<string>;
    referenceId?: Nullable<string>;
    username?: Nullable<string>;
    pid?: Nullable<string>;
    isActive?: Nullable<boolean>;
    phone?: Nullable<string>;
    employeCatergories?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface UsersMain {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    parentOfUsers?: Nullable<Nullable<User>[]>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<DateTime>;
}

export interface ImageOfProperties {
    isDeleted?: Nullable<boolean>;
}

export interface UserOfProperties {
    isDeleted?: Nullable<boolean>;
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
    imageOfUser?: Nullable<User>;
}

export interface Employee {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    updatedAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    pid?: Nullable<string>;
    pidOrder?: Nullable<number>;
    parentOfEmployee?: Nullable<EmployeeMain>;
    userOfEmployee?: Nullable<User>;
}

export interface EmployeeMain {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    employies?: Nullable<Nullable<Employee>[]>;
}

export interface CompositeRole {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    clientRole?: Nullable<boolean>;
    displayName?: Nullable<string>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    referenceId?: Nullable<string>;
    subs?: Nullable<Nullable<string>[]>;
    tanent?: Nullable<string>;
    userAssignedRoles?: Nullable<Nullable<User>[]>;
}

export interface InventoryProperties {
    name?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    createdBy?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    createdAt?: Nullable<DateTime>;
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
    referenceId?: Nullable<string>;
}

export interface TypeProperties {
    name?: Nullable<string>;
}

export interface MeasurmentUnitProperties {
    code?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
}

export interface InventoryStoredInRelationShip {
    amount?: Nullable<number>;
    reserved?: Nullable<number>;
    usable?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
}

export interface Type {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<TypeProperties>;
    measurementUnit?: Nullable<MeasurmentUnit>;
}

export interface MeasurmentUnit {
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<MeasurmentUnitProperties>;
}

export interface InventoryForResourceStoredInRelationShip {
    amount?: Nullable<number>;
    reserved?: Nullable<number>;
    usable?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
}

export interface InventoryForResource {
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<InventoryProperties>;
    materialsForResource?: Nullable<Nullable<MaterialForResource>[]>;
}

export interface MaterialForResource {
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<MaterialProperties>;
    typeForResource?: Nullable<TypeForResource>;
    inventoryForResourceStoredInRelationShip?: Nullable<InventoryForResourceStoredInRelationShip>;
}

export interface TypeForResource {
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<TypeProperties>;
    measurementUnitForResource?: Nullable<MeasurmentUnitForResource>;
}

export interface MeasurmentUnitForResource {
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<MeasurmentUnitProperties>;
}

export interface Role {
    identity: MainObject;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<RoleProperties>;
}

export interface RoleProperties {
    code?: Nullable<string>;
    name?: Nullable<string>;
    displayName?: Nullable<string>;
    realm?: Nullable<string>;
    key?: Nullable<string>;
    isRoot?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    canCopied?: Nullable<boolean>;
    uid?: Nullable<string>;
}

export interface MainObject {
    low: number;
    high: number;
}

export interface UserProperties {
    username?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    timeZone?: Nullable<string>;
    language?: Nullable<string>;
    dateFormat?: Nullable<string>;
    company?: Nullable<string>;
    phone?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    emailVerified?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isExternal?: Nullable<boolean>;
    accessType?: Nullable<AccessType>;
    gender?: Nullable<string>;
    createdAt?: Nullable<Date>;
    landingPage?: Nullable<LandingPage>;
    isUpdPasswordEnabled?: Nullable<boolean>;
    isUpdUserLocaleEnabled?: Nullable<boolean>;
    isUpdProfileEnabled?: Nullable<boolean>;
    isVerifyEmailEnabled?: Nullable<boolean>;
    isConfigureOTPEnabled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    notifyUserConnection?: Nullable<boolean>;
    notifyTimelineVisibility?: Nullable<boolean>;
    notifyMessagePrivacy?: Nullable<boolean>;
    firebaseToken?: Nullable<string>;
    imageUrl?: Nullable<string>;
    referenceId?: Nullable<string>;
}

export interface UserSessions {
    id?: Nullable<string>;
    uid?: Nullable<string>;
    username?: Nullable<string>;
    userId?: Nullable<string>;
    ipAddress?: Nullable<string>;
    start?: Nullable<TimeStampToDate>;
    lastAccess?: Nullable<TimeStampToDate>;
    rememberMe?: Nullable<boolean>;
    clients?: Nullable<JSON>;
}

export interface UserSessionClient {
    id?: Nullable<string>;
    label?: Nullable<string>;
}

export interface Groups {
    id?: Nullable<string>;
    uid?: Nullable<string>;
    name?: Nullable<string>;
    path?: Nullable<string>;
}

export interface UserGroups {
    groups?: Nullable<Nullable<Groups>[]>;
}

export interface UserAttributes {
    attributes?: Nullable<Nullable<UserAttribute>[]>;
}

export interface UserAttribute {
    key?: Nullable<string>;
    value?: Nullable<string>;
}

export interface LoginCredentials {
    access_token?: Nullable<string>;
    expires_in?: Nullable<number>;
    refresh_expires_in?: Nullable<number>;
    refresh_token?: Nullable<string>;
    token_type?: Nullable<string>;
    session_state?: Nullable<string>;
    scope?: Nullable<string>;
    not_before_policy?: Nullable<string>;
}

export interface MutationResponse {
    code: string;
    success: boolean;
    message: string;
}

export interface SupersetLoginResponse {
    token?: Nullable<string>;
}

export type JSON = any;
export type LocalDateTime = any;
export type DateTime = any;
export type Void = any;
export type TimeStampToDate = any;
type Nullable<T> = T | null;

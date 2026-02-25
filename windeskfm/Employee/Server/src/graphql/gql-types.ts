
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum ApplicationStatus {
    DRAFT = "DRAFT",
    SUBMITTED = "SUBMITTED",
    UNDER_REVIEW = "UNDER_REVIEW",
    INTERVIEW_SCHEDULED = "INTERVIEW_SCHEDULED",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    AWAITING_EMPLOYMENT = "AWAITING_EMPLOYMENT",
    WITHDRAWN = "WITHDRAWN"
}

export enum StageStatus {
    PENDING = "PENDING",
    IN_PROGRESS = "IN_PROGRESS",
    COMPLETED = "COMPLETED",
    SKIPPED = "SKIPPED"
}

export enum Decision {
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    CONDITIONAL = "CONDITIONAL"
}

export enum Priority {
    LOW = "LOW",
    NORMAL = "NORMAL",
    HIGH = "HIGH",
    URGENT = "URGENT"
}

export enum DocumentType {
    CV = "CV",
    COVER_LETTER = "COVER_LETTER",
    DIPLOMA = "DIPLOMA",
    CERTIFICATE = "CERTIFICATE",
    ID_COPY = "ID_COPY",
    PHOTO = "PHOTO",
    REFERENCE = "REFERENCE"
}

export enum VerificationStatus {
    PENDING = "PENDING",
    VERIFIED = "VERIFIED",
    REJECTED = "REJECTED"
}

export enum ReviewerRole {
    HR_MANAGER = "HR_MANAGER",
    HR_SPECIALIST = "HR_SPECIALIST",
    OPERATIONS_MANAGER = "OPERATIONS_MANAGER",
    TECH_LEAD = "TECH_LEAD",
    GENERAL_MANAGER = "GENERAL_MANAGER"
}

export enum PositionType {
    SITE_MANAGER = "SITE_MANAGER",
    ACCOUNTANT = "ACCOUNTANT",
    PUBLIC_RELATIONS = "PUBLIC_RELATIONS",
    TECHNICIAN = "TECHNICIAN",
    BLOCK_SUPERVISOR = "BLOCK_SUPERVISOR",
    OTHER = "OTHER"
}

export enum EducationLevel {
    PRIMARY_SCHOOL = "PRIMARY_SCHOOL",
    MIDDLE_SCHOOL = "MIDDLE_SCHOOL",
    HIGH_SCHOOL = "HIGH_SCHOOL",
    UNIVERSITY = "UNIVERSITY",
    MASTERS = "MASTERS",
    PHD = "PHD"
}

export enum ComputerSkillLevel {
    BEGINNER = "BEGINNER",
    INTERMEDIATE = "INTERMEDIATE",
    ADVANCED = "ADVANCED",
    EXPERT = "EXPERT"
}

export enum MilitaryStatus {
    COMPLETED = "COMPLETED",
    EXEMPT = "EXEMPT",
    DEFERRED = "DEFERRED",
    NOT_APPLICABLE = "NOT_APPLICABLE"
}

export enum RetirementStatus {
    NONE = "NONE",
    RETIRED = "RETIRED",
    PARTIAL_RETIREMENT = "PARTIAL_RETIREMENT"
}

export interface EmployeeInput {
    employeePropsInput?: Nullable<EmployeePropsInput>;
    employeeStatu?: Nullable<string>;
}

export interface EmployeePropsInput {
    firstName: string;
    firstName_ar?: Nullable<string>;
    lastName: string;
    lastName_ar?: Nullable<string>;
    email?: Nullable<string>;
    company?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle: string;
    jobTitle_ar?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    phone: string;
    tckn?: Nullable<string>;
    gender?: Nullable<string>;
    image?: Nullable<string>;
    employeeCategoryStr?: Nullable<string>;
    pidOrder?: Nullable<number>;
    pid?: Nullable<string>;
    workSpaces?: Nullable<Nullable<WorkSpace>[]>;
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

export interface EmployeeDeletingInput {
    uid?: Nullable<string>;
}

export interface EmployeeUpdatingInput {
    uid?: Nullable<string>;
    employeeProps?: Nullable<EmployeeUpdateProps>;
    employeeStatu?: Nullable<string>;
    workSpaces?: Nullable<Nullable<WorkSpace>[]>;
}

export interface EmployeeUpdateProps {
    firstName?: Nullable<string>;
    firstName_ar?: Nullable<string>;
    lastName?: Nullable<string>;
    lastName_ar?: Nullable<string>;
    email?: Nullable<string>;
    company?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle?: Nullable<string>;
    jobTitle_ar?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    phone?: Nullable<string>;
    tckn?: Nullable<string>;
    gender?: Nullable<string>;
    image?: Nullable<string>;
    employeeCategoryStr?: Nullable<string>;
    pidOrder?: Nullable<number>;
    pid?: Nullable<string>;
    workSpaces?: Nullable<Nullable<WorkSpace>[]>;
}

export interface UserInput {
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<string[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    pid?: Nullable<string>;
}

export interface ImageInput {
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    updatedAt?: Nullable<LocalDateTime>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    name: string;
    url: string;
}

export interface CardInput {
    uid: string;
    cardNumber: string;
}

export interface UpdateCardInput {
    uid: string;
    isActive?: Nullable<boolean>;
    deactivationReason?: Nullable<string>;
}

export interface ApplicantInput {
    firstName: string;
    lastName: string;
    nationality?: Nullable<string>;
    email: string;
    phone: string;
    tcNumber: string;
    birthDate: string;
}

export interface VirtualUserInput {
    uid: string;
    referenceId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: ReviewerRole;
    department: string;
    isDeleted: boolean;
}

export interface StageFlowInput {
    name: string;
    description?: Nullable<string>;
    version?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDefault?: Nullable<boolean>;
}

export interface ApprovalStageTemplateInput {
    stageFlowId: string;
    name: string;
    description?: Nullable<string>;
    requiredApprovals: number;
    requiresAllApprovals?: Nullable<boolean>;
    expectedDuration?: Nullable<string>;
    deadline?: Nullable<string>;
    evaluationCriteria: string[];
    assignedReviewers: VirtualUserInput[];
}

export interface ApplicationInput {
    applicantId: string;
    targetPosition: string;
    targetDepartment: string;
    targetSalaryRange?: Nullable<string>;
    jobRequirements: string[];
    totalStages: number;
    priority?: Nullable<Priority>;
}

export interface ApprovalStageInput {
    applicationId: string;
    name: string;
    description?: Nullable<string>;
    requiredApprovals: number;
    requiresAllApprovals?: Nullable<boolean>;
    expectedDuration?: Nullable<string>;
    deadline?: Nullable<string>;
    evaluationCriteria: string[];
    assignedReviewers: VirtualUserInput[];
}

export interface IQuery {
    getEmployeeCategory(code?: Nullable<string>): Nullable<Nullable<EmployeeCategory>[]> | Promise<Nullable<Nullable<EmployeeCategory>[]>>;
    getEmployeeStatu(code?: Nullable<string>): Nullable<Nullable<EmployeeStatu>[]> | Promise<Nullable<Nullable<EmployeeStatu>[]>>;
    getAllEmployees(): Nullable<Nullable<Employee>[]> | Promise<Nullable<Nullable<Employee>[]>>;
    getStageFlows(): StageFlow[] | Promise<StageFlow[]>;
    getStageFlow(stageFlowId: string): Nullable<StageFlow> | Promise<Nullable<StageFlow>>;
    getDefaultStageFlow(): Nullable<StageFlow> | Promise<Nullable<StageFlow>>;
    getStageFlowStages(stageFlowId: string): ApprovalStage[] | Promise<ApprovalStage[]>;
    getApplicationStages(applicationId: string): Nullable<Nullable<ApprovalStage>[]> | Promise<Nullable<Nullable<ApprovalStage>[]>>;
    getMyPendingStages(reviewerId: string): Nullable<Nullable<ApprovalStage>[]> | Promise<Nullable<Nullable<ApprovalStage>[]>>;
    getApplicationStageHistory(applicationId: string): Nullable<Nullable<ApprovalStage>[]> | Promise<Nullable<Nullable<ApprovalStage>[]>>;
}

export interface IMutation {
    employeeCreate(employeeInput?: Nullable<EmployeeInput>): Nullable<Nullable<Employee>[]> | Promise<Nullable<Nullable<Employee>[]>>;
    employeeDelete(employeeDeletingInput?: Nullable<EmployeeDeletingInput>): Nullable<Nullable<Employee>[]> | Promise<Nullable<Nullable<Employee>[]>>;
    employeeUpdate(employeeUpdatingInput?: Nullable<EmployeeUpdatingInput>): Nullable<Nullable<Employee>[]> | Promise<Nullable<Nullable<Employee>[]>>;
    updateUserVirtual(userInput?: Nullable<UserInput>): Nullable<Nullable<User>[]> | Promise<Nullable<Nullable<User>[]>>;
    createUserVirtual(pid?: Nullable<string>): Nullable<Nullable<User>[]> | Promise<Nullable<Nullable<User>[]>>;
    createCard(cardInput?: Nullable<CardInput>): Nullable<Nullable<EmployeeCard>[]> | Promise<Nullable<Nullable<EmployeeCard>[]>>;
    updateCard(updateCardInput?: Nullable<UpdateCardInput>): Nullable<Nullable<EmployeeCard>[]> | Promise<Nullable<Nullable<EmployeeCard>[]>>;
    createStageFlow(flow: StageFlowInput): Nullable<StageFlow> | Promise<Nullable<StageFlow>>;
    updateStageFlow(stageFlowId: string, flow: StageFlowInput): Nullable<StageFlow> | Promise<Nullable<StageFlow>>;
    deleteStageFlow(stageFlowId: string): Nullable<boolean> | Promise<Nullable<boolean>>;
    addStageToFlow(stageFlowId: string, afterStageId: string, stage: ApprovalStageTemplateInput): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    removeStageFromFlow(stageFlowId: string, stageId: string): Nullable<boolean> | Promise<Nullable<boolean>>;
    updateStageTemplate(stageId: string, stage: ApprovalStageTemplateInput): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    createApplicationWithStageFlow(applicationId: string, stageFlowId: string): Nullable<Application> | Promise<Nullable<Application>>;
    createApplicationWithStages(applicationId: string, middleStages?: Nullable<ApprovalStageInput[]>, firstStageName?: Nullable<string>, lastStageName?: Nullable<string>): Nullable<Application> | Promise<Nullable<Application>>;
    addIntermediateStage(applicationId: string, afterStageId: string, stage: ApprovalStageInput): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    approveStage(stageId: string, reviewerId: string, decision: Decision, comments?: Nullable<string>, score?: Nullable<number>): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    assignReviewersToStage(stageId: string, reviewers: VirtualUserInput[]): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    removeReviewerFromStage(stageId: string, reviewerId: string): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    updateStageReviewers(stageId: string, reviewers: VirtualUserInput[]): Nullable<ApprovalStage> | Promise<Nullable<ApprovalStage>>;
    deleteApplication(applicationId: string): Nullable<boolean> | Promise<Nullable<boolean>>;
}

export interface ParentOfProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ParentOfPropertiesWithId {
    isDeleted?: Nullable<boolean>;
    employeeId?: Nullable<string>;
}

export interface ImageOfProperties {
    isDeleted?: Nullable<boolean>;
}

export interface EmployeeOfProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ClassifiedByEmployeeStatuProperties {
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdAtStr?: Nullable<string>;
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
    employes?: Nullable<Nullable<Employee>[]>;
}

export interface Employee {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    name?: Nullable<string>;
    employeeCategoryStr?: Nullable<string>;
    pidOrder?: Nullable<number>;
    pid?: Nullable<string>;
    firstName?: Nullable<string>;
    firstName_ar?: Nullable<string>;
    lastName?: Nullable<string>;
    lastName_ar?: Nullable<string>;
    email?: Nullable<string>;
    company?: Nullable<string>;
    department?: Nullable<string>;
    jobTitle?: Nullable<string>;
    jobTitle_ar?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    phone?: Nullable<string>;
    tckn?: Nullable<string>;
    gender?: Nullable<string>;
    imageOfEmployee?: Nullable<Nullable<Image>[]>;
    parentOfEmployee?: Nullable<EmployeeMain>;
    userOfEmployee?: Nullable<User>;
    cardOfEmployee?: Nullable<EmployeeCard>;
    statuOfEmployee?: Nullable<Nullable<EmployeeStatu>[]>;
    attachedDocuments?: Nullable<Nullable<Document>[]>;
    attachedImages?: Nullable<Nullable<Image>[]>;
    requestTypes?: Nullable<Nullable<VirtualRequestType>[]>;
    workSpaces?: Nullable<Nullable<VirtualWorkSpace>[]>;
    Company?: Nullable<Company>;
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

export interface Image {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    url?: Nullable<string>;
}

export interface Document {
    uid?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    url?: Nullable<string>;
    originalName?: Nullable<string>;
    documentType?: Nullable<DocumentType>;
    fileSize?: Nullable<number>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    uploadedAt?: Nullable<LocalDateTime>;
    applicant?: Nullable<Applicant>;
    application?: Nullable<Application>;
}

export interface User {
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
    pid?: Nullable<string>;
    imageOfUser?: Nullable<Image>;
    parentOfUser?: Nullable<UserMain>;
    employeeOfUser?: Nullable<Employee>;
}

export interface UserMain {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    users?: Nullable<Nullable<User>[]>;
}

export interface EmployeeCard {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    pid?: Nullable<string>;
    cardNumber?: Nullable<string>;
    deactivationReason?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    usingOfEmployee?: Nullable<Employee>;
}

export interface EmployeeCardTemplate {
    name?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    uid?: Nullable<string>;
    templateSchema?: Nullable<string>;
    BackgroundImage?: Nullable<Image>;
}

export interface ClassifiedByProperties {
    isDeleted?: Nullable<boolean>;
}

export interface Classification {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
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
    parentOfEmployeeCategoryMain?: Nullable<Classification>;
    employeeCategoriesTr?: Nullable<Nullable<EmployeeCategoryTr>[]>;
    employeeCategoriesEn?: Nullable<Nullable<EmployeeCategoryEn>[]>;
    employeeCategoriesAr?: Nullable<Nullable<EmployeeCategoryAr>[]>;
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
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trParentOfEmployeeCategory?: Nullable<EmployeeCategoryTr>;
    enParentOfEmployeeCategory?: Nullable<EmployeeCategoryEn>;
    arParentOfEmployeeCategory?: Nullable<EmployeeCategoryAr>;
    subEmployeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
    mainEmployeeCategories?: Nullable<Nullable<EmployeeCategory>[]>;
}

export interface EmployeeStatuTr {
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
    employeeStatus?: Nullable<Nullable<EmployeeStatu>[]>;
}

export interface EmployeeStatuEn {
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
    employeeStatus?: Nullable<Nullable<EmployeeStatu>[]>;
}

export interface EmployeeStatuAr {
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
    employeeStatus?: Nullable<Nullable<EmployeeStatu>[]>;
}

export interface EmployeeStatu {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    activePointer?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    selectable?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trParentOfEmployeeStatu?: Nullable<EmployeeStatuTr>;
    enParentOfEmployeeStatu?: Nullable<EmployeeStatuEn>;
    arParentOfEmployeeStatu?: Nullable<EmployeeStatuAr>;
    trustedEmployeeStatu1?: Nullable<Nullable<string>[]>;
}

export interface SubmittedApplicationProperties {
    submittedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
}

export interface HasStageProperties {
    level?: Nullable<number>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
}

export interface NextStageProperties {
    isDeleted?: Nullable<boolean>;
}

export interface AssignedToReviewProperties {
    assignedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
}

export interface ReviewedProperties {
    decision?: Nullable<string>;
    reviewedAt?: Nullable<LocalDateTime>;
    comments?: Nullable<string>;
    score?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
}

export interface UploadedDocumentProperties {
    uploadedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
}

export interface Applicant {
    uid?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    nationality?: Nullable<string>;
    tcNumber?: Nullable<string>;
    birthPlace?: Nullable<string>;
    birthDate?: Nullable<string>;
    gender?: Nullable<string>;
    maritalStatus?: Nullable<string>;
    numberOfChildren?: Nullable<number>;
    profession?: Nullable<string>;
    email?: Nullable<string>;
    phone?: Nullable<string>;
    residenceAddress?: Nullable<string>;
    hasPhysicalDisability?: Nullable<boolean>;
    retirementStatus?: Nullable<RetirementStatus>;
    hasCriminalRecord?: Nullable<boolean>;
    militaryStatus?: Nullable<MilitaryStatus>;
    militaryExemptionReason?: Nullable<string>;
    iskurRegistrationNumber?: Nullable<string>;
    educationLevel?: Nullable<EducationLevel>;
    graduationYear?: Nullable<string>;
    graduationPlace?: Nullable<string>;
    schoolNameAndDepartment?: Nullable<string>;
    additionalEducations?: Nullable<JSON>;
    preferredWorkLocation?: Nullable<string>;
    currentlyWorking?: Nullable<boolean>;
    workExperience?: Nullable<JSON>;
    computerSkillLevel?: Nullable<ComputerSkillLevel>;
    languages?: Nullable<Nullable<JSON>[]>;
    skills?: Nullable<Nullable<string>[]>;
    certifications?: Nullable<Nullable<string>[]>;
    references?: Nullable<Nullable<JSON>[]>;
    hasAcceptedDeclaration?: Nullable<boolean>;
    cvType?: Nullable<string>;
    profilePhotoUrl?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    applications?: Nullable<Nullable<Application>[]>;
    documents?: Nullable<Nullable<Document>[]>;
}

export interface Application {
    uid?: Nullable<string>;
    applicationNumber?: Nullable<string>;
    status?: Nullable<ApplicationStatus>;
    currentStage?: Nullable<number>;
    totalStages?: Nullable<number>;
    priority?: Nullable<Priority>;
    targetPosition?: Nullable<string>;
    targetPositionType?: Nullable<PositionType>;
    otherPositionDescription?: Nullable<string>;
    targetDepartment?: Nullable<string>;
    targetSalaryRange?: Nullable<string>;
    targetWorkLocation?: Nullable<JSON>;
    jobRequirements?: Nullable<Nullable<string>[]>;
    interviewScheduled?: Nullable<boolean>;
    interviewDate?: Nullable<string>;
    interviewType?: Nullable<string>;
    n8nWorkflowId?: Nullable<string>;
    n8nExecutionId?: Nullable<string>;
    webhookUrl?: Nullable<string>;
    submittedAt?: Nullable<LocalDateTime>;
    lastActivityAt?: Nullable<LocalDateTime>;
    expectedCompletionDate?: Nullable<LocalDateTime>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    applicant?: Nullable<Applicant>;
    stageFlow?: Nullable<StageFlow>;
    stages?: Nullable<Nullable<ApprovalStage>[]>;
    documents?: Nullable<Nullable<Document>[]>;
}

export interface StageFlow {
    uid: string;
    name: string;
    description?: Nullable<string>;
    version?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDefault?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    stages?: Nullable<Nullable<ApprovalStage>[]>;
    applications?: Nullable<Nullable<Application>[]>;
}

export interface UsesFlowProperties {
    assignedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
}

export interface ApprovalStage {
    uid?: Nullable<string>;
    level?: Nullable<number>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    status?: Nullable<StageStatus>;
    isTemplate?: Nullable<boolean>;
    templateId?: Nullable<string>;
    requiredApprovals?: Nullable<number>;
    receivedApprovals?: Nullable<number>;
    requiresAllApprovals?: Nullable<boolean>;
    evaluationCriteria?: Nullable<Nullable<string>[]>;
    comments?: Nullable<string>;
    internalNotes?: Nullable<string>;
    score?: Nullable<number>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    application?: Nullable<Application>;
    stageFlow?: Nullable<StageFlow>;
    assignedReviewers?: Nullable<Nullable<VirtualUser>[]>;
    nextStage?: Nullable<ApprovalStage>;
    reviews?: Nullable<Nullable<ReviewEntry>[]>;
}

export interface VirtualUser {
    uid?: Nullable<string>;
    referenceId?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    role?: Nullable<ReviewerRole>;
    department?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    assignedStages?: Nullable<Nullable<ApprovalStage>[]>;
    reviewedStages?: Nullable<Nullable<ApprovalStage>[]>;
}

export interface Company {
    uid?: Nullable<string>;
    name?: Nullable<string>;
    employees?: Nullable<Nullable<Employee>[]>;
    Logo?: Nullable<Image>;
    isDeleted?: Nullable<boolean>;
}

export interface ReviewEntry {
    stageUid?: Nullable<string>;
    reviewer?: Nullable<VirtualUser>;
    decision?: Nullable<string>;
    reviewedAt?: Nullable<LocalDateTime>;
    comments?: Nullable<string>;
    score?: Nullable<number>;
}

export type JSON = any;
export type LocalDateTime = any;
export type DateTime = any;
type Nullable<T> = T | null;

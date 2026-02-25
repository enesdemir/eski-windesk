
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum OrderBy {
    ASC = "ASC",
    DESC = "DESC"
}

export enum CallResultCode {
    WRONG_CALL = "WRONG_CALL",
    REDIRECTED = "REDIRECTED",
    SOLVED = "SOLVED",
    MISSING_CALL = "MISSING_CALL",
    LINE_CUT = "LINE_CUT",
    GIVEN_INFO = "GIVEN_INFO",
    PHONE_NOT_ANSWERED = "PHONE_NOT_ANSWERED",
    CALLER_NOT_REACHED = "CALLER_NOT_REACHED"
}

export enum CallStatus {
    OPEN = "OPEN",
    WORK_IN_PROGRESS = "WORK_IN_PROGRESS",
    CLOSED = "CLOSED"
}

export enum CallDirection {
    INBOUND = "INBOUND",
    OUTBOUND = "OUTBOUND"
}

export enum CallChannel {
    PHONE = "PHONE",
    WEB = "WEB",
    MOBILE = "MOBILE",
    EMAIL = "EMAIL",
    OFFICIAL_LETTER = "OFFICIAL_LETTER",
    AUDIT = "AUDIT",
    ALARM = "ALARM",
    MANUAL = "MANUAL",
    DISPUTE = "DISPUTE",
    COMPLAINT = "COMPLAINT"
}

export enum ScopeLabelsEnum {
    System = "System",
    Component = "Component",
    FacilityStructure = "FacilityStructure"
}

export enum StatusEnum {
    Started = "Started",
    Finished = "Finished"
}

export enum InputTypeEnum {
    BOOLSUCCESS = "BOOLSUCCESS",
    BOOLYES = "BOOLYES",
    TEXT = "TEXT",
    DATE = "DATE",
    NUMBER = "NUMBER"
}

export enum TimePeriodUnits {
    Minutes = "Minutes",
    Hours = "Hours",
    Days = "Days",
    Weeks = "Weeks",
    Months = "Months",
    Years = "Years"
}

export enum PrewiewProcessType {
    Update = "Update",
    Cancel = "Cancel"
}

export enum RecurrenceType {
    ONE_TIME = "ONE_TIME",
    DAILY = "DAILY",
    WEEKLY = "WEEKLY",
    MONTHLY = "MONTHLY"
}

export enum Weekdays {
    MONDAY = "MONDAY",
    TUESDAY = "TUESDAY",
    WEDNESDAY = "WEDNESDAY",
    THURSDAY = "THURSDAY",
    FRIDAY = "FRIDAY",
    SATURDAY = "SATURDAY",
    SUNDAY = "SUNDAY"
}

export enum Positions {
    FIRST = "FIRST",
    SECOND = "SECOND",
    THIRD = "THIRD",
    FOURTH = "FOURTH",
    LAST = "LAST"
}

export enum PreviewOccurrenceUnit {
    MINUTE = "MINUTE",
    HOUR = "HOUR",
    DAY = "DAY",
    MONTH = "MONTH"
}

export enum VacationOptions {
    IGNORE = "IGNORE",
    NEXT_BUSINESS_DAY = "NEXT_BUSINESS_DAY",
    DO_NOT_OCCUR = "DO_NOT_OCCUR"
}

export enum DelayNoticeUnit {
    HOUR = "HOUR",
    DAY = "DAY"
}

export enum ReminderUnits {
    HOUR = "HOUR",
    DAY = "DAY"
}

export enum ProcessTypeEnum {
    DELETE = "DELETE",
    CHANGE_DATE = "CHANGE_DATE",
    IMMEDIATELY = "IMMEDIATELY"
}

export enum SlaTypeEnum {
    serviceDeficiency = "serviceDeficiency",
    usageDeficiencyHalf = "usageDeficiencyHalf",
    usageDeficiencyComplete = "usageDeficiencyComplete"
}

export interface CreateFormInput {
    name: string;
    description?: Nullable<string>;
    formJson: string;
    formTypeId: number;
}

export interface UpdateFormInput {
    id: number;
    description?: Nullable<string>;
    formJson: string;
}

export interface ValidateFormInput {
    formTypeId?: Nullable<number>;
    formJson: string;
    formId?: Nullable<number>;
}

export interface IdLabelInput {
    id?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface AppointmentTaskInput {
    taskCode?: Nullable<string>;
    timeZone?: Nullable<string>;
    slaTime?: Nullable<string>;
    categoryProtocolCode?: Nullable<string>;
    performanceParameter?: Nullable<string>;
    issueRequestType?: Nullable<string>;
    requestedSpaceFrom?: Nullable<string>;
    requestedSpaceTo?: Nullable<string>;
    requestedComponent?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    requestedBy?: Nullable<string>;
    jobId?: Nullable<string>;
}

export interface CreateCallInput {
    requestedBy?: Nullable<Nullable<IdLabelInput>[]>;
    createdBy?: Nullable<Nullable<IdLabelInput>[]>;
    description?: Nullable<string>;
    issueRequestType?: Nullable<Nullable<string>[]>;
    requestedSpaceTo?: Nullable<Nullable<IdLabelInput>[]>;
    requestedSpaceFrom?: Nullable<Nullable<IdLabelInput>[]>;
    requestedComponent?: Nullable<Nullable<IdLabelInput>[]>;
    appointmentDate?: Nullable<LocalDateTime>;
    patientFullName?: Nullable<string>;
    patientProtocolNumber?: Nullable<string>;
    callCode?: Nullable<string>;
    voiceRecordId?: Nullable<string>;
    DNIS?: Nullable<string>;
    ANI?: Nullable<string>;
    resultCode?: Nullable<CallResultCode>;
    status?: Nullable<CallStatus>;
    direction?: Nullable<CallDirection>;
    channel?: Nullable<CallChannel>;
    taskId?: Nullable<string>;
    contactNumber?: Nullable<string>;
    IVRDigits?: Nullable<string>;
    assignee?: Nullable<Nullable<IdLabelInput>[]>;
    slaType?: Nullable<string>;
    disputeTaskId?: Nullable<string>;
    appointmentTask?: Nullable<AppointmentTaskInput>;
    isRepeatCall?: Nullable<boolean>;
}

export interface UpdateCallInput {
    uid: string;
    requestedBy?: Nullable<Nullable<IdLabelInput>[]>;
    description?: Nullable<string>;
    issueRequestType?: Nullable<Nullable<string>[]>;
    requestedSpaceTo?: Nullable<Nullable<IdLabelInput>[]>;
    requestedSpaceFrom?: Nullable<Nullable<IdLabelInput>[]>;
    requestedComponent?: Nullable<Nullable<IdLabelInput>[]>;
    appointmentDate?: Nullable<LocalDateTime>;
    patientFullName?: Nullable<string>;
    patientProtocolNumber?: Nullable<string>;
    callCode?: Nullable<string>;
    voiceRecordId?: Nullable<string>;
    DNIS?: Nullable<string>;
    ANI?: Nullable<string>;
    resultCode?: Nullable<CallResultCode>;
    status?: Nullable<CallStatus>;
    direction?: Nullable<CallDirection>;
    channel?: Nullable<CallChannel>;
    taskId?: Nullable<string>;
    contactNumber?: Nullable<string>;
    IVRDigits?: Nullable<string>;
    assignee?: Nullable<Nullable<IdLabelInput>[]>;
    slaType?: Nullable<string>;
    disputeTaskId?: Nullable<string>;
    taskCode?: Nullable<string>;
    appointmentTask?: Nullable<AppointmentTaskInput>;
    isRepeatCall?: Nullable<boolean>;
}

export interface CreateCheckListInput {
    description?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    estimatedTime?: Nullable<string>;
    timeType?: Nullable<string>;
    versionNo?: Nullable<string>;
    checkItemOrder?: Nullable<Nullable<string>[]>;
    validityStatus?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    checkListType?: Nullable<string>;
}

export interface CheckItemRelationInput {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    checkItems?: Nullable<Nullable<CheckListCheckItemsNodeInfo>[]>;
}

export interface CreateRegulationRelationInput {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    regulations?: Nullable<Nullable<CreateRegulationInput>[]>;
}

export interface CreateRegulationInput {
    name?: Nullable<string>;
    description?: Nullable<string>;
    checkListId: string;
    labels?: Nullable<Nullable<string>[]>;
    regulations: RegulationInput[];
}

export interface DeleteRegulationRelationInput {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    regulations?: Nullable<Nullable<NodeInfos>[]>;
}

export interface DeleteCheckItemRelationInput {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    checkItems?: Nullable<Nullable<NodeInfos>[]>;
}

export interface NodeInfos {
    id: string;
    labels: Nullable<string>[];
}

export interface CheckListCheckItemsNodeInfo {
    id: string;
    labels: Nullable<string>[];
    props?: Nullable<CheckListCheckItemsProp>;
}

export interface CheckListCheckItemsProp {
    isRequired: boolean;
}

export interface UpdateCheckListInput {
    id?: Nullable<string>;
    payload?: Nullable<CreateCheckListInput>;
}

export interface DeleteCheckListInput {
    id?: Nullable<string>;
}

export interface CopyChecklistInput {
    id?: Nullable<number>;
}

export interface StartCheckListValueInput {
    scopeId?: Nullable<number>;
    checkListId?: Nullable<number>;
    scopeLabel?: Nullable<ScopeLabelsEnum>;
    taskId?: Nullable<number>;
}

export interface UpdateCheckListValueStatusInput {
    checkListValueId?: Nullable<number>;
    status?: Nullable<StatusEnum>;
}

export interface AcceptRegulationMessageInput {
    checkListValueId?: Nullable<number>;
    regulationId?: Nullable<number>;
}

export interface SubmitChecklistValueEffortInput {
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    effortType?: Nullable<string>;
    description?: Nullable<string>;
    effortDuration?: Nullable<string>;
    checkListValueId?: Nullable<number>;
}

export interface CheckItemInput {
    description?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    documentRequired?: Nullable<boolean>;
    isRequired?: Nullable<boolean>;
    photoRequired?: Nullable<boolean>;
    inputType?: Nullable<InputTypeEnum>;
    sortUUID?: Nullable<string>;
}

export interface CreateCheckItemInput {
    checkListId: string;
    checkItems: CheckItemInput[];
    sortUUID?: Nullable<string>;
}

export interface UpdateCheckItemInput {
    id?: Nullable<string>;
    payload?: Nullable<CheckItemInput>;
}

export interface DeleteCheckItemInput {
    id?: Nullable<string>;
}

export interface IdLabel {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface DocumentInput {
    name?: Nullable<string>;
    url?: Nullable<string>;
}

export interface ImageInput {
    name?: Nullable<string>;
    url?: Nullable<string>;
}

export interface CreateCheckItemValueInput {
    checkListValueId: number;
    checkItemId: number;
    inputValue?: Nullable<JSON>;
}

export interface CreateWorkSpaceMaintenanceMainInput {
    name?: Nullable<string>;
    description?: Nullable<string>;
    woCategory?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    tags?: Nullable<Nullable<string>[]>;
    priority?: Nullable<PriorityInput>;
    maintenanceCategory?: Nullable<MaintenanceTypeInput>;
    component?: Nullable<Nullable<ComponentInput>[]>;
    system?: Nullable<Nullable<SystemInput>[]>;
    location?: Nullable<Nullable<LocationInput>[]>;
    documents?: Nullable<Nullable<DocumentInput>[]>;
    images?: Nullable<Nullable<DocumentInput>[]>;
    workspace?: Nullable<IdLabels>;
    workflow?: Nullable<IdLabels>;
    responsibleUser?: Nullable<UserInput>;
}

export interface CodeInput {
    code?: Nullable<string>;
}

export interface UpdateMaintenancePlanInput {
    name?: Nullable<string>;
    id?: Nullable<number>;
    description?: Nullable<string>;
    woCategory?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    tags?: Nullable<Nullable<string>[]>;
    priority?: Nullable<CodeInput>;
    maintenanceCategory?: Nullable<CodeInput>;
    component?: Nullable<Nullable<IdLabels>[]>;
    system?: Nullable<Nullable<IdLabels>[]>;
    location?: Nullable<Nullable<IdLabels>[]>;
    workspace?: Nullable<IdLabels>;
    workflow?: Nullable<IdLabels>;
    responsibleUser?: Nullable<UserInput>;
}

export interface MaintenanceCategory {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface LocationInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface MaintenanceTypeInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface PriorityInput {
    labels?: Nullable<Nullable<string>[]>;
    code?: Nullable<string>;
}

export interface UserInput {
    labels?: Nullable<Nullable<string>[]>;
    id?: Nullable<string>;
    userId?: Nullable<string>;
}

export interface SystemInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface ComponentInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface UpdateWorkSpaceMaintenanceMainInput {
    id?: Nullable<number>;
}

export interface UpdateMaintenancePrewiewScheduleInput {
    id: number;
    taskStartDate?: Nullable<LocalDateTime>;
    prewiewProcessType: PrewiewProcessType;
}

export interface IdLabels {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface ScheduleCheckListInput {
    scheduleUID?: Nullable<string>;
    checklist?: Nullable<IdLabels>;
}

export interface AddChecksToMaintenanceNodesInput {
    maintenance?: Nullable<IdLabels>;
    checkLists?: Nullable<Nullable<ScheduleCheckListInput>[]>;
}

export interface SetMaintenanceTaskStatusInput {
    maintenanceTask?: Nullable<IdLabels>;
    maintenanceTaskScopeItem?: Nullable<IdLabels>;
}

export interface SetCheckListValueInput {
    checkList?: Nullable<IdLabels>;
    checkItem?: Nullable<IdLabels>;
    value?: Nullable<string>;
}

export interface SetWorkSafetyRegulationInput {
    checkItem?: Nullable<IdLabels>;
    value?: Nullable<string>;
}

export interface CheckItemValueInput {
    value?: Nullable<IdLabels>;
}

export interface FileUploadMetaInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
}

export interface RegulationInput {
    name?: Nullable<string>;
    description?: Nullable<string>;
}

export interface UpdateRegulationInput {
    id?: Nullable<string>;
    payload?: Nullable<RegulationInput>;
}

export interface DeleteRegulationInput {
    id?: Nullable<string>;
}

export interface IdCodeArrayInput {
    id: string;
    codes: Nullable<string>[];
}

export interface CreateSchedulerInput {
    uid?: Nullable<string>;
    maintenancePlan?: Nullable<IdLabels>;
    supportPlan?: Nullable<IdLabels>;
    workspace?: Nullable<IdLabels>;
    name?: Nullable<string>;
    startDate?: Nullable<DateTime>;
    endDate?: Nullable<DateTime>;
    recurrenceType?: Nullable<RecurrenceType>;
    monthlyOccurrence?: Nullable<MonthlyOccurrenceInput>;
    weeklyOccurrence?: Nullable<WeeklyOccurrence>;
    dailyOccurrence?: Nullable<DailyOccurrence>;
    previewOccurrence?: Nullable<PreviewOccurrence>;
    notificationTypes?: Nullable<NotificationTypes>;
    reminder?: Nullable<ReminderInput>;
    delayNotice?: Nullable<DelayNoticeInput>;
    oneTimeOccurrence?: Nullable<OneTimeOccurrence>;
    holidayOption?: Nullable<VacationOptions>;
    weekendOption?: Nullable<VacationOptions>;
}

export interface DelayNoticeInput {
    value?: Nullable<number>;
    unit?: Nullable<DelayNoticeUnit>;
}

export interface ExactOccurrenceDayOfMonth {
    value?: Nullable<string>;
}

export interface WeekdayOccurrenceOfMonth {
    weekDay?: Nullable<Weekdays>;
    position?: Nullable<Positions>;
}

export interface PreviewOccurrence {
    value?: Nullable<number>;
    unit?: Nullable<PreviewOccurrenceUnit>;
}

export interface NotificationTypes {
    mail?: Nullable<boolean>;
    im?: Nullable<boolean>;
}

export interface ReminderInput {
    value?: Nullable<number>;
    unit?: Nullable<ReminderUnits>;
}

export interface MonthlyOccurrenceInput {
    occurrenceMonth?: Nullable<Nullable<number>[]>;
    exact?: Nullable<ExactOccurrenceDayOfMonth>;
    weekday?: Nullable<WeekdayOccurrenceOfMonth>;
    timeString?: Nullable<string>;
}

export interface WeeklyOccurrence {
    occurrenceDays?: Nullable<Nullable<Weekdays>[]>;
    timeString?: Nullable<string>;
}

export interface DailyOccurrence {
    time?: Nullable<string>;
}

export interface OneTimeOccurrence {
    dateTime?: Nullable<string>;
}

export interface RescheduleMaintenanceTaskInputs {
    dateTime?: Nullable<string>;
    timezone?: Nullable<string>;
    schedulerId?: Nullable<number>;
}

export interface RescheduleSupportTaskInputs {
    dateTime?: Nullable<string>;
    timezone?: Nullable<string>;
    schedulerId?: Nullable<number>;
}

export interface CreateSlaInput {
    parentOfWorkFlow: string;
    workSpaceId: number;
    name: string;
    description?: Nullable<string>;
    tag?: Nullable<string[]>;
    isActive: boolean;
    blockStates?: Nullable<Nullable<string>[]>;
}

export interface CreateSubSlaInput {
    parentOfSla: string;
    name: string;
    description?: Nullable<string>;
    tag?: Nullable<string[]>;
    calendarOfSubSla?: Nullable<string>;
    startState: string;
    endState: string;
    time: string;
    canExtendTime: boolean;
    subSlaApprover?: Nullable<Nullable<string>[]>;
    orderNo?: Nullable<number>;
    hasEscalation?: Nullable<boolean>;
    escalationTime?: Nullable<string>;
    subSlaType?: Nullable<string>;
}

export interface UpdateSlaInput {
    id: number;
    parentOfWorkFlow?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    blockStates?: Nullable<Nullable<string>[]>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    slaType?: Nullable<string>;
    categoryProtocolCode?: Nullable<string>;
    performanceParameter?: Nullable<string>;
    performanceParameterDescription?: Nullable<string>;
    service?: Nullable<string>;
    importanceLevel?: Nullable<string>;
    hysClass?: Nullable<string>;
    hdsClass?: Nullable<string>;
    heClass?: Nullable<string>;
    areaClass?: Nullable<string>;
    keClass?: Nullable<string>;
    kysClass?: Nullable<string>;
    kdsClass?: Nullable<string>;
    performanceParameterTitle?: Nullable<string>;
    formula?: Nullable<Nullable<string>[]>;
    penalty?: Nullable<string>;
}

export interface UpdateSubSlaInput {
    id: number;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    startState?: Nullable<string>;
    endState?: Nullable<string>;
    calendarOfSubSla?: Nullable<string>;
    time?: Nullable<string>;
    parentOfSla?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canExtendTime?: Nullable<boolean>;
    subSlaApprover?: Nullable<Nullable<string>[]>;
    orderNo?: Nullable<number>;
    hasEscalation?: Nullable<boolean>;
    escalationTime?: Nullable<string>;
    subSlaType?: Nullable<string>;
}

export interface CreateSlaCalendarInput {
    id?: Nullable<number>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface WorkingHoursInput {
    slaCalendarId?: Nullable<number>;
    workingDays?: Nullable<Nullable<WorkingHoursDay>[]>;
}

export interface WorkingHoursDay {
    day?: Nullable<string>;
    added?: Nullable<Nullable<WorkingHoursArray>[]>;
    updated?: Nullable<Nullable<Updated>[]>;
    deleted?: Nullable<Nullable<number>[]>;
    isAllDay?: Nullable<boolean>;
}

export interface Updated {
    id?: Nullable<number>;
    workingHours?: Nullable<WorkingHoursArray>;
}

export interface WorkingHoursArray {
    startTime?: Nullable<LocalDateTime>;
    endTime?: Nullable<LocalDateTime>;
    id?: Nullable<number>;
}

export interface CreateWorkSpaceSupportMainInput {
    name?: Nullable<string>;
    description?: Nullable<string>;
    woCategory?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    tags?: Nullable<Nullable<string>[]>;
    priority?: Nullable<PriorityInput>;
    supportCategory?: Nullable<SupportTypeInput>;
    component?: Nullable<Nullable<ComponentInput>[]>;
    system?: Nullable<Nullable<SystemInput>[]>;
    location?: Nullable<Nullable<LocationInput>[]>;
    documents?: Nullable<Nullable<DocumentInput>[]>;
    images?: Nullable<Nullable<DocumentInput>[]>;
    workspace?: Nullable<IdLabels>;
    workflow?: Nullable<IdLabels>;
    responsibleUser?: Nullable<UserInput>;
}

export interface SupportCategory {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface SupportTypeInput {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface UpdateWorkSpaceSupportMainInput {
    id?: Nullable<number>;
}

export interface UpdateSupportPrewiewScheduleInput {
    id: number;
    taskStartDate?: Nullable<LocalDateTime>;
    prewiewProcessType: PrewiewProcessType;
}

export interface AddChecksToSupportNodesInput {
    support?: Nullable<IdLabels>;
    checkLists?: Nullable<Nullable<ScheduleCheckListInput>[]>;
}

export interface SetSupportTaskStatusInput {
    supportTask?: Nullable<IdLabels>;
    supportTaskScopeItem?: Nullable<IdLabels>;
}

export interface UpdateSupportPlanInput {
    name?: Nullable<string>;
    id?: Nullable<number>;
    description?: Nullable<string>;
    woCategory?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    tags?: Nullable<Nullable<string>[]>;
    priority?: Nullable<CodeInput>;
    supportCategory?: Nullable<CodeInput>;
    component?: Nullable<Nullable<IdLabels>[]>;
    system?: Nullable<Nullable<IdLabels>[]>;
    location?: Nullable<Nullable<IdLabels>[]>;
    workspace?: Nullable<IdLabels>;
    workflow?: Nullable<IdLabels>;
    responsibleUser?: Nullable<UserInput>;
}

export interface UpdateTaskTypePropertiesInput {
    id: number;
    properties?: Nullable<Nullable<string>[]>;
}

export interface TaskOptionProperties {
    page: string;
    limit: string;
    orderBy?: Nullable<OrderBy>;
    orderByColumn?: Nullable<string>;
}

export interface AddNodeToTaskInput {
    identifier?: Nullable<string>;
    variableName?: Nullable<string>;
    value?: Nullable<Nullable<NodeValue>[]>;
    label?: Nullable<Nullable<string>[]>;
}

export interface NodeValue {
    id?: Nullable<string>;
    amount?: Nullable<number>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    effortDuration?: Nullable<string>;
    effortType?: Nullable<string>;
    description?: Nullable<string>;
}

export interface DeleteNodeFromTaskInput {
    rootId?: Nullable<string>;
    rootLabel?: Nullable<Nullable<string>[]>;
    variableName?: Nullable<string>;
    childId?: Nullable<string>;
    childLabel?: Nullable<Nullable<string>[]>;
    childOfChildId?: Nullable<string>;
    childOfChildLabel?: Nullable<Nullable<string>[]>;
    detailId?: Nullable<string>;
}

export interface AddNodeToSubTaskInput {
    subTaskLabels?: Nullable<Nullable<string>[]>;
    subTaskId?: Nullable<number>;
    taskId?: Nullable<number>;
    taskLabel?: Nullable<Nullable<string>[]>;
    variableName?: Nullable<string>;
    value?: Nullable<Nullable<JSON>[]>;
}

export interface SubTaskMaterialRequestInputIdLabelInput {
    identifier?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface SubTaskMaterialRequestInputOriginatedByInput {
    id?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface RequestedSpareOfMaterialIdInput {
    id?: Nullable<string>;
    properties?: Nullable<RequestedSpareOfMaterialIdPropertiesInput>;
}

export interface RequestedSpareOfMaterialIdPropertiesInput {
    count?: Nullable<number>;
}

export interface SubTaskMaterialRequestInput {
    idLabel: SubTaskMaterialRequestInputIdLabelInput;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    originiatedBy?: Nullable<SubTaskMaterialRequestInputOriginatedByInput>;
    templatedBy?: Nullable<Nullable<string>[]>;
    requestedSpareOf?: Nullable<Nullable<RequestedSpareOfInput>[]>;
}

export interface SubTaskMaterialRequestInputForResource {
    idLabel: SubTaskMaterialRequestInputIdLabelInput;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    originiatedBy?: Nullable<SubTaskMaterialRequestInputOriginatedByInput>;
    templatedBy?: Nullable<Nullable<string>[]>;
    requestedResourcesOf?: Nullable<Nullable<RequestedResourcesOfInput>[]>;
}

export interface RequestedResourcesOfInput {
    id?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
    amount?: Nullable<number>;
    materialId?: Nullable<Nullable<RequestedResourcesOfMaterialIdInput>[]>;
    materialInput?: Nullable<MaterialInput>;
    userInput?: Nullable<UserInput>;
}

export interface RequestedSpareOfInput {
    id?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
    amount?: Nullable<number>;
    materialId?: Nullable<Nullable<RequestedSpareOfMaterialIdInput>[]>;
    materialInput?: Nullable<MaterialInput>;
    userInput?: Nullable<UserInput>;
}

export interface RequestedResourcesOfMaterialIdInput {
    id?: Nullable<string>;
    properties?: Nullable<RequestedResourcesOfMaterialIdPropertiesInput>;
}

export interface RequestedResourcesOfMaterialIdPropertiesInput {
    count?: Nullable<number>;
}

export interface UpdateTaskInput {
    taskId: string;
    stateId: string;
    deliveredTime?: Nullable<string>;
    time?: Nullable<string>;
}

export interface CreateTaskInput {
    auto?: Nullable<boolean>;
    taskPropsInput: TaskPropsInput;
    createTaskRelationsInCodeInput?: Nullable<CreateTaskRelationsInCodeInput>;
    createTaskRelationsInIdInput?: Nullable<CreateTaskRelationsInIdInput>;
    createTaskRelationsOutInput?: Nullable<CreateTaskRelationsOutInput>;
    createTaskParamsInput?: Nullable<CreateTaskParamsInput>;
}

export interface TaskPropsInput {
    appointmentDate?: Nullable<LocalDateTime>;
    dueDate?: Nullable<LocalDateTime>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    rootCauseDescription?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    timeZone: string;
    isHelpDesk?: Nullable<boolean>;
    fromIntegration?: Nullable<boolean>;
    integrationSource?: Nullable<string>;
    integrationCode?: Nullable<string>;
    integrationTransactionId?: Nullable<string>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
    slaType?: Nullable<SlaTypeEnum>;
    canceled?: Nullable<boolean>;
    isIdentityCardTask?: Nullable<boolean>;
}

export interface CreateTaskRelationsInCodeInput {
    priority?: Nullable<Nullable<string>[]>;
    requestType?: Nullable<Nullable<string>[]>;
    woCategory?: Nullable<Nullable<string>[]>;
    supportWoCategory?: Nullable<Nullable<string>[]>;
    supportType?: Nullable<Nullable<string>[]>;
    issueRequestType?: Nullable<Nullable<string>[]>;
    additionalSupportRequestType?: Nullable<Nullable<string>[]>;
    rootCause?: Nullable<Nullable<string>[]>;
    templatedBy: string;
}

export interface CreateTaskRelationsInIdInput {
    originiatedBy?: Nullable<string>;
    note?: Nullable<Nullable<NoteInput>[]>;
    effort?: Nullable<Nullable<EffortInput>[]>;
    depended_on?: Nullable<string>;
    sla?: Nullable<string>;
    userGroup?: Nullable<string>;
    callId?: Nullable<string>;
    otherCallId?: Nullable<Nullable<string>[]>;
    createdBy?: Nullable<Nullable<IdLabelInput>[]>;
}

export interface NoteInput {
    note: string;
    noteDate: LocalDateTime;
    noteUserInput?: Nullable<UserInput>;
}

export interface EffortInput {
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    effortDuration?: Nullable<number>;
    effortType?: Nullable<string>;
    description?: Nullable<string>;
    effortUserInput?: Nullable<UserInput>;
}

export interface CreateTaskRelationsOutInput {
    createdBy?: Nullable<Nullable<IdLabelInput>[]>;
    requestedBy?: Nullable<Nullable<IdLabelInput>[]>;
    requestedComponents?: Nullable<Nullable<IdLabelInput>[]>;
    requestedSpaces?: Nullable<Nullable<IdLabelInput>[]>;
    documents?: Nullable<Nullable<IdLabelInput>[]>;
    requestedSpareOf?: Nullable<Nullable<RequestedSpareOfInput>[]>;
    requestedResourcesOf?: Nullable<Nullable<RequestedResourcesOfInput>[]>;
    referenceId?: Nullable<Nullable<IdLabelInput>[]>;
    canceledBy?: Nullable<Nullable<IdLabelInput>[]>;
}

export interface MaterialInput {
    id?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface CreateTaskParamsInput {
    isMyWork?: Nullable<boolean>;
    container?: Nullable<ContainerInput>;
    isHelpDesk?: Nullable<boolean>;
}

export interface ContainerInput {
    containerId?: Nullable<string>;
    containerLabel?: Nullable<Nullable<string>[]>;
    workSpace?: Nullable<string>;
}

export interface RelOutInput {
    createTaskRelationsOutInput?: Nullable<CreateTaskRelationsOutInput>;
    taskTypeRelationOuts?: Nullable<JSON>;
}

export interface ChangeJobInput {
    jobId?: Nullable<string>;
    processType?: Nullable<ProcessTypeEnum>;
    date?: Nullable<LocalDateTime>;
    taskCode?: Nullable<string>;
    callId?: Nullable<string>;
    processSource?: Nullable<string>;
}

export interface CreateWorkFlowInput {
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    default?: Nullable<boolean>;
    workSpaceId?: Nullable<string>;
    taskTypeCode?: Nullable<string>;
    referenceId?: Nullable<number>;
    code?: Nullable<string>;
}

export interface UpdateWorkFlowInput {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    workSpaceId?: Nullable<number>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    default?: Nullable<boolean>;
}

export interface SetDefaultLocationInput {
    isDefaultLocation: boolean;
    spaceId?: Nullable<string>;
}

export interface IMutation {
    createForm(createFormInput: CreateFormInput): Nullable<Form> | Promise<Nullable<Form>>;
    updateForm(updateFormInput: UpdateFormInput): Nullable<Form> | Promise<Nullable<Form>>;
    createCall(createCallInput: CreateCallInput): Nullable<Call>[] | Promise<Nullable<Call>[]>;
    updateCall(updateCallInput: UpdateCallInput): Nullable<Call>[] | Promise<Nullable<Call>[]>;
    createCheckList(createCheckListInput: CreateCheckListInput): CheckList | Promise<CheckList>;
    updateCheckList(updateCheckListInput: UpdateCheckListInput): Nullable<CheckList> | Promise<Nullable<CheckList>>;
    deleteCheckList(deleteCheckListInput: DeleteCheckListInput): Nullable<CheckList> | Promise<Nullable<CheckList>>;
    copyChecklist(copyChecklistInput?: Nullable<CopyChecklistInput>): Nullable<CheckList> | Promise<Nullable<CheckList>>;
    createCheckListCheckItemRelation(createCheckItemRelationInput: CheckItemRelationInput): CheckList | Promise<CheckList>;
    updateCheckListCheckItemRelation(updateCheckItemRelationInput: CheckItemRelationInput): CheckList | Promise<CheckList>;
    deleteCheckListCheckItemRelation(deleteCheckItemRelationInput: DeleteCheckItemRelationInput): CheckList | Promise<CheckList>;
    createCheckListRegulationRelation(createRegulationRelationInput: CreateRegulationRelationInput): CheckList | Promise<CheckList>;
    deleteCheckListRegulationRelation(deleteRegulationRelationInput: DeleteRegulationRelationInput): CheckList | Promise<CheckList>;
    startCheckListValue(startCheckListValueInput: StartCheckListValueInput): CheckList | Promise<CheckList>;
    startCheckListValueForSupport(startCheckListValueInput: StartCheckListValueInput): CheckList | Promise<CheckList>;
    updateCheckListValueStatus(updateCheckListValueStatusInput: UpdateCheckListValueStatusInput): CheckList | Promise<CheckList>;
    acceptRegulationMessage(acceptRegulationMessageInput: AcceptRegulationMessageInput): CheckList | Promise<CheckList>;
    submitChecklistValueEffort(submitChecklistValueEffortInput: SubmitChecklistValueEffortInput[]): CheckList | Promise<CheckList>;
    createCheckItem(createCheckItemInput: CreateCheckItemInput): Nullable<CheckItem> | Promise<Nullable<CheckItem>>;
    updateCheckItem(updateCheckItemInput: UpdateCheckItemInput): Nullable<CheckItem> | Promise<Nullable<CheckItem>>;
    deleteCheckItem(deleteCheckItemInput: DeleteCheckItemInput): Nullable<CheckItem> | Promise<Nullable<CheckItem>>;
    createCheckItemValue(createCheckItemValueInput: CreateCheckItemValueInput): Nullable<CheckValue> | Promise<Nullable<CheckValue>>;
    createMaintenancePlan(createMaintenanceInput?: Nullable<CreateWorkSpaceMaintenanceMainInput>): Nullable<WorkSpaceMaintenanceMain> | Promise<Nullable<WorkSpaceMaintenanceMain>>;
    addChecksToMaintenanceNodes(addChecksToMaintenanceNodesInput?: Nullable<AddChecksToMaintenanceNodesInput>): Nullable<Message> | Promise<Nullable<Message>>;
    setWorkSafetyRegulation(setWorkSafetyRegulationInput?: Nullable<SetWorkSafetyRegulationInput>): Nullable<Message> | Promise<Nullable<Message>>;
    setCheckListValuesStatus(setCheckListValueInput?: Nullable<SetCheckListValueInput>): Nullable<Message> | Promise<Nullable<Message>>;
    uploadFile(fileUploadMetaInput?: Nullable<FileUploadMetaInput>, files?: Nullable<Upload[]>): Nullable<Message> | Promise<Nullable<Message>>;
    rollbackMaintenancePlanCreation(WorkSpaceMaintenanceMainId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    cancelMaintenancePlans(MaintenanceMainIds?: Nullable<Nullable<number>[]>): Nullable<Message> | Promise<Nullable<Message>>;
    rescheduleMaintenancePlan(MaintenanceMainId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    updateMaintenancePlan(updateMaintenancePlanInput?: Nullable<UpdateMaintenancePlanInput>): Nullable<Message> | Promise<Nullable<Message>>;
    createRegulation(createRegulationInput: CreateRegulationInput): Nullable<Regulation> | Promise<Nullable<Regulation>>;
    updateRegulation(updateRegulationInput: UpdateRegulationInput): Nullable<Regulation> | Promise<Nullable<Regulation>>;
    deleteRegulation(deleteRegulationInput: DeleteRegulationInput): Nullable<Regulation> | Promise<Nullable<Regulation>>;
    addRequestTypeToWorkSpaceResources(idCodeArrayInput: IdCodeArrayInput): Nullable<WorkSpaceEnvironment> | Promise<Nullable<WorkSpaceEnvironment>>;
    deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput: IdCodeArrayInput): Nullable<WorkSpaceEnvironment> | Promise<Nullable<WorkSpaceEnvironment>>;
    createScheduler(createSchedulerInput?: Nullable<CreateSchedulerInput>): Nullable<Scheduler> | Promise<Nullable<Scheduler>>;
    cancelATaskScheduler(schedulerId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    cancelASupportTaskScheduler(schedulerId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    rescheduleMaintenanceTask(rescheduleMaintenanceTaskInputs?: Nullable<RescheduleMaintenanceTaskInputs>): Nullable<Message> | Promise<Nullable<Message>>;
    rescheduleSupportTask(rescheduleSupportTaskInputs?: Nullable<RescheduleSupportTaskInputs>): Nullable<Message> | Promise<Nullable<Message>>;
    createSla(createSlaInput: CreateSlaInput): Nullable<Sla> | Promise<Nullable<Sla>>;
    createSubSla(createSubSlaInput: Nullable<CreateSubSlaInput>[]): Nullable<Nullable<SubSla>[]> | Promise<Nullable<Nullable<SubSla>[]>>;
    updateSla(updateSlaInput: UpdateSlaInput): Nullable<Sla> | Promise<Nullable<Sla>>;
    updateSubSla(updateSubSlaInput: Nullable<UpdateSubSlaInput>[]): Nullable<Nullable<SubSla>[]> | Promise<Nullable<Nullable<SubSla>[]>>;
    createSlaCalendar(createSlaCalendarInput: CreateSlaCalendarInput): SlaCalendar | Promise<SlaCalendar>;
    deleteSlaCalendar(deleteSlaCalendarInput: CreateSlaCalendarInput): SlaCalendar | Promise<SlaCalendar>;
    updateSlaCalendar(updateSlaCalendar: CreateSlaCalendarInput): SlaCalendar | Promise<SlaCalendar>;
    addWorkingHours(addWorkingHoursInput: WorkingHoursInput): Nullable<Day> | Promise<Nullable<Day>>;
    createSupportPlan(createSupportInput?: Nullable<CreateWorkSpaceSupportMainInput>): Nullable<WorkSpaceSupportMain> | Promise<Nullable<WorkSpaceSupportMain>>;
    addChecksToSupportNodes(addChecksToSupportNodesInput?: Nullable<AddChecksToSupportNodesInput>): Nullable<Message> | Promise<Nullable<Message>>;
    updateSupportPrewiewSchedule(updateSupportPrewiewScheduleInput?: Nullable<UpdateSupportPrewiewScheduleInput>): Nullable<SupportPreview> | Promise<Nullable<SupportPreview>>;
    rollbackSupportPlanCreation(WorkSpaceSupportMainId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    cancelSupportPlans(supportMainIds?: Nullable<Nullable<number>[]>): Nullable<Message> | Promise<Nullable<Message>>;
    rescheduleSupportPlan(SupportMainId?: Nullable<number>): Nullable<Message> | Promise<Nullable<Message>>;
    updateSupportPlan(updateSupportPlanInput?: Nullable<UpdateSupportPlanInput>): Nullable<Message> | Promise<Nullable<Message>>;
    updateTaskTypeProperties(updateTaskTypeProperties: UpdateTaskTypePropertiesInput): TaskType | Promise<TaskType>;
    addNodeToTask(addNodeToTaskInput: Nullable<AddNodeToTaskInput>[]): Nullable<string> | Promise<Nullable<string>>;
    addNodeToSubTask(addNodeToSubTaskInput: Nullable<AddNodeToSubTaskInput>[]): Nullable<string> | Promise<Nullable<string>>;
    deleteNodeFromTask(deleteNodeFromTaskInput: Nullable<DeleteNodeFromTaskInput>[]): Nullable<ResponseObject> | Promise<Nullable<ResponseObject>>;
    create(createTaskInput: CreateTaskInput): Nullable<TaskCommon>[] | Promise<Nullable<TaskCommon>[]>;
    subTaskMaterialRequest(subTaskMaterialRequestInput?: Nullable<SubTaskMaterialRequestInput>): Nullable<FaultTask> | Promise<Nullable<FaultTask>>;
    subTaskMaterialRequestForResource(subTaskMaterialRequestInputForResource?: Nullable<SubTaskMaterialRequestInputForResource>): Nullable<FaultTask> | Promise<Nullable<FaultTask>>;
    update(updateTaskInput: UpdateTaskInput): Nullable<TaskGeneral>[] | Promise<Nullable<TaskGeneral>[]>;
    createWorkFlow(createWorkFlowInput: CreateWorkFlowInput): Nullable<WorkFlow> | Promise<Nullable<WorkFlow>>;
    updateOneWorkspaceWorkFlow(updateWorkFlowInput: UpdateWorkFlowInput): Nullable<WorkFlow> | Promise<Nullable<WorkFlow>>;
    deleteSubSlaApproverRelations(id: string): Nullable<string> | Promise<Nullable<string>>;
    setDefaultLocation(setDefaultLocationInput: SetDefaultLocationInput): Nullable<boolean> | Promise<Nullable<boolean>>;
}

export interface FormMain {
    canDelete: boolean;
    id?: Nullable<number>;
    isActive: boolean;
    isCanceled: boolean;
    isDeleted: boolean;
    key: string;
    labels?: Nullable<string[]>;
    name: string;
    realm: string;
    formTypeMain: FormTypeMain[];
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface FormTypeMain {
    canDelete: boolean;
    id?: Nullable<number>;
    isActive: boolean;
    isCanceled: boolean;
    isDeleted: boolean;
    key: string;
    labels?: Nullable<string[]>;
    name: string;
    realm: string;
    formTypes: FormType[];
    formMain?: Nullable<FormMain>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface FormType {
    canDelete: boolean;
    id?: Nullable<number>;
    isActive: boolean;
    isDeleted: boolean;
    key: string;
    labels?: Nullable<string[]>;
    name: string;
    elements?: Nullable<string>;
    formTypeMain?: Nullable<FormTypeMain>;
    forms: Form[];
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface Form {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    name: string;
    description?: Nullable<string>;
    canDelete: boolean;
    canDisplay: boolean;
    isDeleted: boolean;
    isCanceled: boolean;
    isActive: boolean;
    key: string;
    formType?: Nullable<FormType>;
    formRevisions: FormRevision[];
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface FormRevision {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    name: string;
    description?: Nullable<string>;
    canDelete: boolean;
    canDisplay: boolean;
    isDeleted: boolean;
    isCanceled: boolean;
    isActive: boolean;
    key: string;
    form?: Nullable<Form>;
    formJson: string;
    revisionNumber: number;
    formResponses: FormResponse[];
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface FormResponseMain {
    canDelete: boolean;
    id?: Nullable<number>;
    isActive: boolean;
    isCanceled: boolean;
    isDeleted: boolean;
    key: string;
    labels?: Nullable<string[]>;
    name: string;
    realm: string;
    formMain?: Nullable<FormMain>;
    formResponses: FormResponse[];
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface FormResponse {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete: boolean;
    canDisplay: boolean;
    isDeleted: boolean;
    isCanceled: boolean;
    isActive: boolean;
    key: string;
    formResponseMain: FormResponseMain;
    formRevision: FormRevision;
    responseJson: string;
    isDraft: boolean;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface CheckList {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<CheckListProperties>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    checkItemOrder?: Nullable<Nullable<string>[]>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    versionNo?: Nullable<string>;
    validityStatus?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    estimatedTime?: Nullable<string>;
    timeType?: Nullable<string>;
    key?: Nullable<string>;
    name: string;
    tag: Nullable<string>[];
    updatedAt?: Nullable<LocalDateTime>;
    CheckListValues: CheckListValue[];
    checkListType: CheckListType[];
    scheduler: Schedule[];
    includesOfCheckItems: CheckItem[];
    hasRegulations: Regulation[];
    CheckListMain: CheckListMain[];
}

export interface CheckListProperties {
    description?: Nullable<string>;
    className?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    id?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    canDisplay?: Nullable<boolean>;
    name?: Nullable<string>;
    estimatedTime?: Nullable<string>;
    timeType?: Nullable<string>;
    versionNo?: Nullable<string>;
    validityStatus?: Nullable<LocalDateTime>;
}

export interface CheckItem {
    id?: Nullable<number>;
    labels: string[];
    properties?: Nullable<CheckItemProperties>;
    canDelete: boolean;
    canDisplay: boolean;
    checkItemsParentOf: CheckItemsMain[];
    includesOfCheckList: CheckList[];
    className: string;
    createdAt: LocalDateTime;
    description: string;
    documentRequired?: Nullable<boolean>;
    isRequired?: Nullable<boolean>;
    inputType?: Nullable<string>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key: string;
    name: string;
    photoRequired?: Nullable<boolean>;
    tag: Nullable<string>[];
    updatedAt?: Nullable<LocalDateTime>;
    CheckItemValue: CheckItemValue[];
    sortUUID?: Nullable<string>;
}

export interface CheckItemProperties {
    id?: Nullable<number>;
    key?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    documentRequired?: Nullable<boolean>;
    isRequired?: Nullable<boolean>;
    inputType?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    photoRequired?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    externalNode?: Nullable<boolean>;
    trId?: Nullable<string>;
}

export interface CheckValue {
    id?: Nullable<number>;
    name?: Nullable<string>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    canDisplay?: Nullable<boolean>;
    inputValue?: Nullable<JSON>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface IQuery {
    getRequestTypeWithTaskCount(): Nullable<RequestType> | Promise<Nullable<RequestType>>;
    getUserAssigneeTaskStates(taskType?: Nullable<string>, userId?: Nullable<string>): Nullable<Ids> | Promise<Nullable<Ids>>;
    getUserGroupTaskStates(taskType?: Nullable<string>): Nullable<Ids> | Promise<Nullable<Ids>>;
    evaluateSchedulerOccurrenceDates(createSchedulerInput?: Nullable<CreateSchedulerInput>): Nullable<Nullable<DateTime>[]> | Promise<Nullable<Nullable<DateTime>[]>>;
    getSubSlaApprovers(subSlaId?: Nullable<string>): Nullable<Nullable<SlaMain>[]> | Promise<Nullable<Nullable<SlaMain>[]>>;
    getTasksAndStatesWhichAssignedToUserPagination(options?: Nullable<TaskOptionProperties>, workSpaceId?: Nullable<string>): Nullable<Nullable<TaskMainType>[]> | Promise<Nullable<Nullable<TaskMainType>[]>>;
    getTasksAndStatesCanBeApproveByCurrentUserPagination(options?: Nullable<TaskOptionProperties>, workSpaceId?: Nullable<string>): Nullable<Nullable<TaskMainType>[]> | Promise<Nullable<Nullable<TaskMainType>[]>>;
    getTasksByRequestType(options?: Nullable<TaskOptionProperties>, requestTypeId?: Nullable<string>, workSpaceId?: Nullable<string>): Nullable<Nullable<TaskMainType>[]> | Promise<Nullable<Nullable<TaskMainType>[]>>;
    getEffortsByTaskId(taskId?: Nullable<string>): Nullable<Nullable<EffortMainType>[]> | Promise<Nullable<Nullable<EffortMainType>[]>>;
    getSparesByTaskId(taskId?: Nullable<string>): Nullable<Nullable<SpareMainType>[]> | Promise<Nullable<Nullable<SpareMainType>[]>>;
    getTaskTypeProperties(typeCode: string): Nullable<TaskTypeMain> | Promise<Nullable<TaskTypeMain>>;
    getTaskFull(taskId: string): Nullable<TaskGeneral> | Promise<Nullable<TaskGeneral>>;
    getTasksAndStateHistories(taskId: string): Nullable<TaskGeneral> | Promise<Nullable<TaskGeneral>>;
    getSubSlaExpectedTimeDurationAndCountFlag(taskId?: Nullable<string>, stateId?: Nullable<string>): Nullable<ExceptedTimeRemainingDurationStatFlag> | Promise<Nullable<ExceptedTimeRemainingDurationStatFlag>>;
    workFlows(): Nullable<Nullable<WorkFlow>[]> | Promise<Nullable<Nullable<WorkFlow>[]>>;
    statesOfWorkFlow(id: number): Nullable<WorkflowState> | Promise<Nullable<WorkflowState>>;
    statesOfWorkSpace(id: number): Nullable<WorkSpaceState> | Promise<Nullable<WorkSpaceState>>;
    getUser(): Nullable<UserVirtualWorkSpace> | Promise<Nullable<UserVirtualWorkSpace>>;
}

export interface RequestType {
    id: number;
    name: string;
    taskCount: number;
    children?: Nullable<Nullable<RequestType>[]>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: RequestTypeEn[];
    parentOfTr: RequestTypeTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    trustedRequestType2?: Nullable<Nullable<number>[]>;
    trustedRequestType1?: Nullable<Nullable<number>[]>;
}

export interface Call {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    no?: Nullable<number>;
    code?: Nullable<string>;
    requestedBy: UserVirtualWorkSpace[];
    description?: Nullable<string>;
    issueRequestType: IssueRequestType[];
    requestedSpaceTo: FacilityStructureVirtualTask[];
    requestedSpaceFrom: FacilityStructureVirtualTask[];
    requestedComponent: ComponentVirtualTask[];
    contactNumber?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    patientFullName?: Nullable<string>;
    patientProtocolNumber?: Nullable<string>;
    viewingDate?: Nullable<LocalDateTime>;
    viewingPlaningDate?: Nullable<LocalDateTime>;
    callCode?: Nullable<string>;
    voiceRecordId?: Nullable<string>;
    IVRDigits?: Nullable<string>;
    DNIS?: Nullable<string>;
    ANI?: Nullable<string>;
    resultCode?: Nullable<string>;
    status?: Nullable<string>;
    direction?: Nullable<string>;
    channel?: Nullable<string>;
    createdBy: UserVirtualWorkSpace[];
    assignee: UserVirtualWorkSpace[];
    isActive?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    task: TaskGeneral[];
    hasAssignedToUser?: Nullable<boolean>;
    documents: Document[];
    workSpace: WorkSpace[];
    slaType?: Nullable<string>;
    disputeTask: TaskGeneral[];
    appointmentTask: AppointmentTask[];
    appointmentTaskAction: AppointmentTask[];
    appointmentHistory: AppointmentHistory[];
}

export interface CallSequence {
    id?: Nullable<number>;
    callSequence?: Nullable<Nullable<number>[]>;
}

export interface AppointmentTask {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    taskCode?: Nullable<string>;
    requestedBy?: Nullable<string>;
    description?: Nullable<string>;
    issueRequestType?: Nullable<string>;
    requestedSpaceTo?: Nullable<string>;
    requestedSpaceFrom?: Nullable<string>;
    requestedComponent?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    slaTime?: Nullable<string>;
    categoryProtocolCode?: Nullable<string>;
    performanceParameter?: Nullable<string>;
    timeZone?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    call: Call[];
    callAction: Call[];
    jobId?: Nullable<string>;
    appointmentHistory: AppointmentHistory[];
    topRequestType: IssueRequestType[];
}

export interface AppointmentHistory {
    id?: Nullable<number>;
    uid?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    taskCode?: Nullable<string>;
    callCode?: Nullable<string>;
    requestedBy?: Nullable<string>;
    createdBy?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    jobId?: Nullable<string>;
    processType?: Nullable<string>;
    processSource?: Nullable<string>;
    lastProcess?: Nullable<boolean>;
    appointmentTask: AppointmentTask[];
    call: Call[];
}

export interface CheckListType {
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    code?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    realm?: Nullable<string>;
}

export interface Regulation {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    checkListsHas: CheckList[];
    CheckListValue: CheckItemValue[];
    className?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    properties?: Nullable<RegulationProperties>;
}

export interface ChecklistValueScope {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name: string;
    MaintenanceTask: Maintenance[];
    SupportTask: Support[];
    ScopeItem: ChecklistValueScope[];
}

export interface Technician {
    id?: Nullable<number>;
    referenceId: string;
    referenceLabel: Nullable<string>[];
    url: string;
    urlType: string;
    userOriginal?: Nullable<JSON>;
}

export interface Effort {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    effortDuration?: Nullable<string>;
    effortOfUsers: UserVirtualWorkSpace[];
    effortType?: Nullable<string>;
    endDate?: Nullable<LocalDateTime>;
    ScopeMaintenanceEffort: CheckListValue[];
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    owner?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    deletedBy: UserVirtualWorkSpace[];
}

export interface Component {
    id?: Nullable<number>;
    referenceId?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
}

export interface System {
    id?: Nullable<number>;
    referenceId?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
}

export interface FacilityStructure {
    id?: Nullable<number>;
    referenceId?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
}

export interface CheckListValue {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    name: string;
    key?: Nullable<string>;
    completionTime?: Nullable<LocalDateTime>;
    Effort: Effort[];
    CheckList: CheckList[];
    MaintenanceTask: Maintenance[];
    SupportTask: Support[];
    ScopeItem: ChecklistValueScope[];
    Status: CheckListValueStatusNode[];
    Regulation: Regulation[];
    Component: Component[];
    System: System[];
    FacilityStructure: FacilityStructure[];
    Technician: Technician[];
    CheckItemValue: CheckItemValue[];
    Image: Image[];
    Document: Document[];
    UsedSpare: Spare[];
    UsedResources: Resource[];
    RequestedMaterial: MaterialRequestTask[];
}

export interface Image {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdAtDate?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId: string;
    updatedAt: LocalDateTime;
    updatedAtDate: string;
    url: string;
    user: UserVirtualWorkSpace[];
}

export interface Document {
    description?: Nullable<string>;
    id?: Nullable<number>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    url?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    faultsAttacheddocuments: FaultTask[];
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    taskKey?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    labels?: Nullable<Nullable<string>[]>;
    tag?: Nullable<Nullable<string>[]>;
    canDisplay?: Nullable<boolean>;
    createdAtDate?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAtDate?: Nullable<string>;
    workspace: WorkSpace[];
    user: UserVirtualWorkSpace[];
    deletedBy: UserVirtualWorkSpace[];
    state: WorkSpaceWorkFlowState[];
}

export interface CheckListValueStatusMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    Statuses: CheckListValueStatusNode[];
}

export interface CheckListValueStatusNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    CheckListValue: CheckListValue[];
}

export interface WorkOrderRoot {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    name: string;
    owner: string;
    parentOfClassifications: Classification[];
    parentOfCronJobs: CronJobMain[];
    parentOfDecisionModelNotations: DecisionModelNotationMain[];
    parentOfFeatures: FeatureMain[];
    parentOfProjectTypes: ProjectTypeMain[];
    parentOfTaskTypes: TaskTypeMain[];
    parentOfWorkFlows: WorkFlowMain[];
    parentOfWorkSpaces: WorkSpaceMain[];
    parentOfUserMain: UserMain[];
    realm: string;
    tag: Nullable<string>[];
    updatedAt: LocalDateTime;
}

export interface WorkOrderClassificationQuery {
    code?: Nullable<string>;
    name?: Nullable<string>;
    key?: Nullable<string>;
    issueRequestTypeFirstLevels_en?: Nullable<Nullable<WorkOrderClassificationQuery>[]>;
    issueRequestTypeFirstLevels_tr?: Nullable<Nullable<WorkOrderClassificationQuery>[]>;
    issueRequestTypeFirstLevels_ar?: Nullable<Nullable<WorkOrderClassificationQuery>[]>;
    issueRequestTypeFirstLevel?: Nullable<Nullable<WorkOrderClassificationQuery>[]>;
}

export interface Classification {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    code?: Nullable<string>;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    priorityTr: PriorityTr[];
    priorityEn: PriorityEn[];
    requestTypeTr: RequestTypeTr[];
    requestTypeEn: RequestTypeEn[];
    requestSubjectTypeTr: RequestedSubjectTypeTr[];
    requestSubjectTypeEn: RequestedSubjectTypeEn[];
    woCategoryTr: WoCategoryTr[];
    woCategoryEn: WoCategoryEn[];
    supportWoCategoryTr: SupportWoCategoryTr[];
    supportWoCategoryEn: SupportWoCategoryEn[];
    supportTypeTr: SupportTypeTr[];
    supportTypeEn: SupportTypeEn[];
    issueRequestTypeTr: IssueRequestTypeTr[];
    issueRequestTypeEn: IssueRequestTypeEn[];
    issueRequestTypeAr: IssueRequestTypeAr[];
    materialRequestCategoryTr: MaterialRequestCategoryTr[];
    materialRequestCategoryEn: MaterialRequestCategoryEn[];
}

export interface CronJobMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm?: Nullable<string>;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface DecisionModelNotationMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface MaintenanceMainNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    realm: string;
    name?: Nullable<string>;
    rootsParentOf: WorkOrderRoot[];
    MaintenanceMain: MaintenanceMain[];
}

export interface WorkFlowMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    parentOfWorkFlows: WorkSpaceWorkFlow[];
    realm?: Nullable<string>;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface WorkFlow {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
    nodeMainProperties?: Nullable<NodeMainProperties>;
    workFlowProperties?: Nullable<WorkFlowProperties>;
}

export interface State {
    id?: Nullable<number>;
    labels: string[];
    isDefault?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    key?: Nullable<string>;
    nextStates?: Nullable<Nullable<NextStates>[]>;
    canDisplay?: Nullable<boolean>;
    description?: Nullable<string>;
    className?: Nullable<string>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isFinalState?: Nullable<boolean>;
    mainStateId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface WorkSpaceMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    createdBy: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    parentOfWorkSpaces: WorkSpace[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface TaskTypeMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    realm?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    rootsParentOf: WorkOrderRoot[];
    childsTr: TaskTypeTr[];
    childsEn: TaskTypeEn[];
}

export interface FeatureMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface RegulationMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
}

export interface CheckListMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    name: string;
    rootsParentOf: WorkOrderRoot[];
    parentOfCheckList: CheckList[];
    realm: string;
}

export interface CheckItemsMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    name: string;
    rootsParentOf: WorkOrderRoot[];
    CheckItems: CheckItem[];
    realm: string;
}

export interface SchedulesNodes {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    realm?: Nullable<string>;
    rootsParentOf: WorkOrderRoot[];
}

export interface UserMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    childs: UserVirtualWorkSpace[];
    parentOfUsers: UserVirtualWorkSpaceForQuery[];
}

export interface LanguageMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    parentOfTr: Tr[];
    parentOfEn: En[];
    parentOfAr: Ar[];
    languages: Language[];
    realm: string;
    rootsParentOf: WorkOrderRoot[];
}

export interface Language {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface Tr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface En {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface Ar {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    realm: string;
}

export interface ProjectTypeMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    realm: string;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    rootsParentOf: WorkOrderRoot[];
    projectTypesEnsParentOf: ProjectTypesEn[];
    projectTypesTrsParentOf: ProjectTypesTr[];
}

export interface ProjectTypesEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: ProjectTypeMain[];
    parentOfProjectTypes: ProjectType[];
}

export interface ProjectTypesTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: ProjectTypeMain[];
    parentOfProjectTypes: ProjectType[];
}

export interface ProjectType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    projectTypesEnsParentOf: ProjectTypesEn[];
    projectTypesTrsParentOf: ProjectTypesTr[];
}

export interface SlaMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    name: string;
    owner?: Nullable<string>;
    parentOfSlas: Sla[];
    realm: string;
    rootsParentOf: WorkOrderRoot[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt: LocalDateTime;
}

export interface Ids {
    name?: Nullable<string>;
    id?: Nullable<number>;
    name1?: Nullable<string>;
    id1?: Nullable<Nullable<number>[]>;
    name2?: Nullable<string>;
    id2?: Nullable<Nullable<number>[]>;
    totalCount?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    taskState?: Nullable<Nullable<Id1Id2>[]>;
}

export interface Id1Id2 {
    id1?: Nullable<number>;
    id2?: Nullable<number>;
}

export interface TaskStateGroup {
    taskId?: Nullable<number>;
    stateId?: Nullable<number>;
    groupId?: Nullable<number>;
}

export interface WareHouseMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    childs: WareHouse[];
}

export interface ContactMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    childs: Contact[];
}

export interface FacilityStructureMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    childs: FacilityStructureVirtualTask[];
}

export interface AssetMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    spareMain: SpareMain[];
    resourceMain: ResourceMain[];
    componetMain: ComponentMain[];
}

export interface SpareMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    assetMain: AssetMain[];
    childs: Spare[];
}

export interface ResourceMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    assetMain: AssetMain[];
    childs: Resource[];
}

export interface ComponentMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    assetMain: AssetMain[];
    childs: ComponentVirtualTask[];
}

export interface SiemensMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    childs: OtherSystemInfo[];
}

export interface YysMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot?: Nullable<boolean>;
    key?: Nullable<string>;
    name: string;
    tag?: Nullable<Nullable<string>[]>;
    realm: string;
    updatedAt?: Nullable<LocalDateTime>;
    childs: OtherSystemInfo[];
}

export interface CheckItemValue {
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    inputValue?: Nullable<JSON>;
    inputValueParsed?: Nullable<JSON>;
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    CheckListValue: CheckListValue[];
    CheckItem: CheckItem[];
    Image: Image[];
    Document: Document[];
}

export interface ChangeReason {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: ChangeReasonEn[];
    parentOfTr: ChangeReasonTr[];
}

export interface ChangeReasonEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeReason[];
}

export interface ChangeReasonTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeReason[];
}

export interface ChangeRisk {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: ChangeReasonEn[];
    parentOfTr: ChangeReasonTr[];
}

export interface ChangeRiskEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeRisk[];
}

export interface ChangeRiskTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeRisk[];
}

export interface ChangeType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: ChangeTypeEn[];
    parentOfTr: ChangeTypeTr[];
}

export interface ChangeTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeType[];
}

export interface ChangeTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChangeType[];
}

export interface ChannelSource {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: ChannelSourceEn[];
    parentOfTr: ChannelSourceTr[];
}

export interface ChannelSourceEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChannelSource[];
}

export interface ChannelSourceTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ChannelSource[];
}

export interface Hardware {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: HardwareEn[];
    parentOfTr: HardwareTr[];
}

export interface HardwareEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Hardware[];
}

export interface HardwareTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Hardware[];
}

export interface Impact {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: ImpactEn[];
    parentOfTr: ImpactTr[];
}

export interface ImpactEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Impact[];
}

export interface ImpactTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Impact[];
}

export interface InvestigationReason {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: InvestigationReasonEn[];
    parentOfTr: InvestigationReasonTr[];
}

export interface InvestigationReasonEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: InvestigationReason[];
}

export interface InvestigationReasonTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: InvestigationReason[];
}

export interface Priority {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: PriorityEn[];
    parentOfTr: PriorityTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    trustedPriority2?: Nullable<Nullable<number>[]>;
    trustedPriority1?: Nullable<Nullable<number>[]>;
    label?: Nullable<Nullable<string>[]>;
}

export interface PriorityEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    priorities: Priority[];
}

export interface PriorityTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    priorities: Priority[];
}

export interface RootCause {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: RootCauseEn[];
    parentOfTr: RootCauseTr[];
    parentOfAr: RootCauseAr[];
    upperRootCause: RootCause[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    trustedRootCause2?: Nullable<Nullable<number>[]>;
    trustedRootCause1?: Nullable<Nullable<number>[]>;
    issueRequestTypes: IssueRequestType[];
    isHelpDeskRootCause?: Nullable<boolean>;
}

export interface RootCauseEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: RootCause[];
}

export interface RootCauseTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: RootCause[];
}

export interface RootCauseAr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: RootCause[];
}

export interface WorkOrderRootCause {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: WorkOrderRootCauseEn[];
    parentOfTr: WorkOrderRootCauseTr[];
    upperRootCause: WorkOrderRootCause[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    trustedRootCause2?: Nullable<Nullable<number>[]>;
    trustedRootCause1?: Nullable<Nullable<number>[]>;
}

export interface WorkOrderRootCauseEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: WorkOrderRootCause[];
}

export interface WorkOrderRootCauseTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: WorkOrderRootCause[];
}

export interface SupportRootCause {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SupportRootCauseEn[];
    parentOfTr: SupportRootCauseTr[];
    upperRootCause: SupportRootCause[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    trustedRootCause2?: Nullable<Nullable<number>[]>;
    trustedRootCause1?: Nullable<Nullable<number>[]>;
}

export interface SupportRootCauseEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: SupportRootCause[];
}

export interface SupportRootCauseTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootCauses: SupportRootCause[];
}

export interface RequestTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    requestTypes: RequestType[];
}

export interface RequestTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    requestTypes: RequestType[];
}

export interface RequestedSubjectType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: RequestedSubjectTypeEn[];
    parentOfTr: RequestedSubjectTypeTr[];
    trustedRequestedSubjectType2?: Nullable<Nullable<number>[]>;
    trustedRequestedSubjectType1?: Nullable<Nullable<number>[]>;
}

export interface RequestedSubjectTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    requestedSubjectTypes: RequestedSubjectType[];
}

export interface RequestedSubjectTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    requestedSubjectTypes: RequestedSubjectType[];
}

export interface ServiceDeskTeam {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: ServiceDeskTeamEn[];
    parentOfTr: ServiceDeskTeamTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface ServiceDeskTeamEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ServiceDeskTeam[];
}

export interface ServiceDeskTeamTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: ServiceDeskTeam[];
}

export interface Software {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: SoftwareEn[];
    parentOfTr: SoftwareTr[];
}

export interface SoftwareEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Software[];
}

export interface SoftwareTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: Software[];
}

export interface TaskClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: TaskClassEn[];
    parentOfTr: TaskClassTr[];
}

export interface TaskClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: TaskClass[];
}

export interface TaskClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: TaskClass[];
}

export interface TaskExecutionType {
    canDelete: boolean;
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: TaskExecutionTypeEn[];
    parentOfTr: TaskExecutionTypeTr[];
}

export interface TaskExecutionTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: TaskExecutionType[];
}

export interface TaskExecutionTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: TaskExecutionType[];
}

export interface WoCategory {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: WoCategoryEn[];
    parentOfTr: WoCategoryTr[];
    trustedWoCategory2?: Nullable<Nullable<number>[]>;
    trustedWoCategory1?: Nullable<Nullable<number>[]>;
}

export interface WoCategoryEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    woCategories: WoCategory[];
}

export interface WoCategoryTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    woCategories: WoCategory[];
}

export interface WorkSpaceType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    updatedAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    workSpaceTypesEnsParentOf: WorkSpaceTypesEn[];
    workSpaceTypesTrsParentOf: WorkSpaceTypesTr[];
}

export interface WorkSpaceTypesEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    parentOfWorkSpaceTypes: WorkSpaceType[];
}

export interface WorkSpaceTypesTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key?: Nullable<string>;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    parentOfWorkSpaceTypes: WorkSpaceType[];
}

export interface SupportWoCategory {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner: string;
    trId: string;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: SupportWoCategoryEn[];
    parentOfTr: SupportWoCategoryTr[];
    trustedSupportWoCategory2?: Nullable<Nullable<number>[]>;
    trustedSupportWoCategory1?: Nullable<Nullable<number>[]>;
}

export interface SupportWoCategoryEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: SupportWoCategory[];
}

export interface SupportWoCategoryTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    rootsParentOf: SupportWoCategory[];
}

export interface SupportType {
    id?: Nullable<number>;
    labels: string[];
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: SupportTypeEn[];
    parentOfTr: SupportTypeTr[];
    trustedSupportType2?: Nullable<Nullable<number>[]>;
    trustedSupportType1?: Nullable<Nullable<number>[]>;
}

export interface SupportTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    supportTypes: SupportType[];
}

export interface SupportTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    supportTypes: SupportType[];
}

export interface IssueRequestType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    featureList?: Nullable<Nullable<string>[]>;
    parentOfAr: IssueRequestTypeAr[];
    parentOfEn: IssueRequestTypeEn[];
    parentOfTr: IssueRequestTypeTr[];
    parentOfIssueRequestType: IssueRequestType[];
    trustedIssueRequestType2?: Nullable<Nullable<number>[]>;
    trustedIssueRequestType1?: Nullable<Nullable<number>[]>;
    serviceCorrectionCoefficient?: Nullable<string>;
    category?: Nullable<string>;
    rootCauses: RootCause[];
    recursiveParentsOfIssueRequestType?: Nullable<Nullable<IssueRequestType>[]>;
    rootParentsOfIssueRequestType?: Nullable<Nullable<IssueRequestType>[]>;
    proposalName: IssueRequestType[];
    addedByToTask: UserVirtualWorkSpace[];
}

export interface IssueRequestTypeAr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    issueRequestTypes: IssueRequestType[];
    otherSystemUpdate: OtherSystemYys[];
}

export interface IssueRequestTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    issueRequestTypes: IssueRequestType[];
    otherSystemUpdate: OtherSystemYys[];
}

export interface IssueRequestTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    issueRequestTypes: IssueRequestType[];
    otherSystemUpdate: OtherSystemYys[];
}

export interface AdditionalSupportRequestType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    featureList?: Nullable<Nullable<string>[]>;
    parentOfEn: AdditionalSupportRequestTypeEn[];
    parentOfTr: AdditionalSupportRequestTypeTr[];
    trustedAdditionalSupportRequestType2?: Nullable<Nullable<number>[]>;
    trustedAdditionalSupportRequestType1?: Nullable<Nullable<number>[]>;
}

export interface AdditionalSupportRequestTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    additionalSupportRequestTypes: AdditionalSupportRequestType[];
}

export interface AdditionalSupportRequestTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    additionalSupportRequestTypes: AdditionalSupportRequestType[];
}

export interface SLAType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLATypeEn[];
    parentOfTr: SLATypeTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLATypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    slaTypes: SLAType[];
}

export interface SLATypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    slaTypes: SLAType[];
}

export interface SLAImportanceLevel {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAImportanceLevelEn[];
    parentOfTr: SLAImportanceLevelTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAImportanceLevelEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    importanceLevels: SLAImportanceLevel[];
}

export interface SLAImportanceLevelTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    importanceLevels: SLAImportanceLevel[];
}

export interface SLAHYSClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAHYSClassEn[];
    parentOfTr: SLAHYSClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAHYSClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    hysClasses: SLAHYSClass[];
}

export interface SLAHYSClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    hysClasses: SLAHYSClass[];
}

export interface SLAHDSClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAHDSClassEn[];
    parentOfTr: SLAHDSClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAHDSClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    hdsClasses: SLAHDSClass[];
}

export interface SLAHDSClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    hdsClasses: SLAHDSClass[];
}

export interface SLAHEClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAHEClassEn[];
    parentOfTr: SLAHEClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAHEClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    heClasses: SLAHEClass[];
}

export interface SLAHEClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    heClasses: SLAHEClass[];
}

export interface AreaClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: AreaClassEn[];
    parentOfTr: AreaClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface AreaClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    areaClasses: AreaClass[];
}

export interface AreaClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    areaClasses: AreaClass[];
}

export interface SLAKEClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAKEClassEn[];
    parentOfTr: SLAKEClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAKEClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    keClasses: SLAKEClass[];
}

export interface SLAKEClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    keClasses: SLAKEClass[];
}

export interface SLAKYSClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAKYSClassEn[];
    parentOfTr: SLAKYSClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAKYSClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    kysClasses: SLAHYSClass[];
}

export interface SLAKYSClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    kysClasses: SLAHYSClass[];
}

export interface SLAKDSClass {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    parentOfEn: SLAKDSClassEn[];
    parentOfTr: SLAKDSClassTr[];
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface SLAKDSClassEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    kdsClasses: SLAKDSClass[];
}

export interface SLAKDSClassTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    kdsClasses: SLAKDSClass[];
}

export interface Penalty {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    classType?: Nullable<string>;
    errorScore?: Nullable<string>;
    penaltyRate?: Nullable<string>;
    slaType?: Nullable<string>;
}

export interface MaterialRequestCategory {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay: boolean;
    code: string;
    createdAt: LocalDateTime;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key: string;
    language: string;
    name: string;
    trId?: Nullable<string>;
    updatedAt: LocalDateTime;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfEn: MaterialRequestCategoryEn[];
    parentOfTr: MaterialRequestCategoryTr[];
    MaterialRequestCategory2?: Nullable<Nullable<number>[]>;
    trustedMaterialRequestCategory1?: Nullable<Nullable<number>[]>;
}

export interface MaterialRequestCategoryEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    materialRequestCategories: MaterialRequestCategory[];
}

export interface MaterialRequestCategoryTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied: boolean;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isRoot: boolean;
    key: string;
    language: string;
    name: string;
    realm: string;
    mainRootsParentOf: Classification[];
    materialRequestCategories: MaterialRequestCategory[];
}

export interface UserMaterialDeliverDetail {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    taskId: number;
    wareHouseId: number;
    amount: number;
    deliveredDate: LocalDateTime;
    parentOfUser: UserVirtualWorkSpace;
    parentOfSpare: Spare;
    parentOfResource: Resource;
}

export interface UserMaterialUseDetail {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    taskId: number;
    amount: number;
    usedDate: LocalDateTime;
    parentOfUser: UserVirtualWorkSpace;
    parentOfSpare: Spare;
    parentOfResource: Resource;
}

export interface Spare {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    materialRequestsDeliveredSpareOf: MaterialRequestTask[];
    materialRequestsHasVirtualRelation: MaterialRequestTask[];
    materialRequestsRequestedSpareOf: MaterialRequestTask[];
    spareAdderUsersForRequest: UserVirtualWorkSpace[];
    spareAdderUsersForDeliver: UserVirtualWorkSpace[];
    spareAdderUsersForUse: UserVirtualWorkSpace[];
    parentOfSpare: SpareMain;
}

export interface Resource {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    materialRequestsDeliveredResourcesOf: MaterialRequestTask[];
    materialRequestsHasVirtualRelation: MaterialRequestTask[];
    materialRequestsRequestedResourcesOf: MaterialRequestTask[];
    resourcesAdderUsersForRequest: UserVirtualWorkSpace[];
    resourcesAdderUsersForDeliver: UserVirtualWorkSpace[];
    resourcesAdderUsersForUse: UserVirtualWorkSpace[];
    parentOfResource: ResourceMain;
}

export interface FacilityStructureVirtualTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    nameOriginal?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    referenceRootId?: Nullable<string>;
    referenceStructureId?: Nullable<string>;
    referenceBuildingId?: Nullable<string>;
    referenceBlockId?: Nullable<string>;
    referenceFloorId?: Nullable<string>;
    referenceSpaceId?: Nullable<string>;
    parentOfSpace: FacilityStructureMain;
    defaultLocation: UserVirtualWorkSpace[];
}

export interface ComponentVirtualTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    parentOfComponent: ComponentMain;
}

export interface WareHouse {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    parentOfWareHouse: WareHouseMain;
}

export interface Contact {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    parentOfContact: ContactMain;
}

export interface OtherSystemInfo {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    uid?: Nullable<string>;
    parentOfSiemens: SiemensMain;
    parentOfYys: YysMain;
}

export interface OtherSystemYys {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    uid?: Nullable<string>;
}

export interface UserVirtualWorkSpaceForQuery {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    userName?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    userGroupsHasMember: UserGroupVirtualWorkSpace[];
    workSpacesHasMember: WorkSpace[];
    workSpacesIsDefaultOf: WorkSpace[];
    statesAssignedto: WorkSpaceWorkFlowState[];
    userOriginal?: Nullable<JSON>;
    nameOriginal?: Nullable<string>;
    faultsCreatedby: FaultTask[];
    faultsHasVirtualRelation: FaultTask[];
    faultsRequestedby: FaultTask[];
    parentOfUser: UserMain;
}

export interface DMN2 {
    id?: Nullable<number>;
    name?: Nullable<string>;
    rules?: Nullable<string>;
    argWeight?: Nullable<string>;
    columnSchema?: Nullable<string>;
    WorkSpace?: Nullable<WorkSpace>;
}

export interface MaintenanceMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    scopeType?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    woCategory?: Nullable<string>;
    owner?: Nullable<string>;
    trId: string;
    updatedAt?: Nullable<LocalDateTime>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    Components: ComponentsMain[];
    FacilityStructures: FacilityStructuresMain[];
    Systems: SystemsMain[];
    tags?: Nullable<Nullable<string>[]>;
    prioritiy: Priority[];
    createdbyUsers: UserVirtualWorkSpace[];
    MaintenanceType: MaintenanceType[];
    WorkSpaceMaintenanceMains: WorkSpaceMaintenanceMain[];
    Status: MaintenanceMainStatus[];
    Tasks: Maintenance[];
    responsibleUser: UserVirtualWorkSpace[];
    responsibleUserVirtual: UserVirtualWorkSpace[];
}

export interface MaintenancePrioritiy {
    id?: Nullable<number>;
    labels: string[];
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    code?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
    MaintenancePlan: MaintenanceMain[];
    SupportPlan: SupportMain[];
}

export interface MaintenanceType {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    language?: Nullable<string>;
    owner?: Nullable<string>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
}

export interface MaintenanceMainStatusMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    parentOfStatuses: MaintenanceMainStatusMain[];
    Statuses: MaintenanceMainStatus[];
}

export interface MaintenanceMainStatus {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    language?: Nullable<string>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    MaintenancePlan: MaintenanceMain[];
}

export interface WorkSpaceMaintenanceMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    maintenancePeriodUnit?: Nullable<string>;
    maintenancePeriodValue?: Nullable<number>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    totalEstimatedTimeUnit?: Nullable<string>;
    totalEstimatedTimeValue?: Nullable<number>;
    trId?: Nullable<string>;
    workFlows: WorkSpaceWorkFlow[];
    workSpaces: WorkSpace[];
    updatedAt?: Nullable<LocalDateTime>;
    previewScheduler: Schedule[];
    maintenanceMains: MaintenanceMain[];
    createdbyUsers: UserVirtualWorkSpace[];
    TaskScheduler: SubSchedule[];
    responsibleUser: UserVirtualWorkSpace[];
    responsibleUserVirtual: UserVirtualWorkSpace[];
}

export interface Maintenance {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    ScheduledBy: Schedule[];
    SubSchedule: SubSchedule[];
    MaintenancePlan: MaintenanceMain[];
    WorkSpaceMaintenanceMain: WorkSpaceMaintenanceMain[];
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
}

export interface WorkSpaceEnvironment {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    requestTypeBy: IssueRequestType[];
    parentWorkSpace?: Nullable<WorkSpace>;
    FacilityStructure: FacilityStructure[];
}

export interface Schedule {
    id?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    targetId: number;
    name?: Nullable<string>;
    trId?: Nullable<string>;
    targetLabels?: Nullable<Nullable<string>[]>;
    schedulerHandlerKey: string;
    oneTimeOccurrenceDateTime?: Nullable<LocalDateTime>;
    planStartDate?: Nullable<DateTime>;
    planEndDate?: Nullable<DateTime>;
    startDate?: Nullable<DateTime>;
    endDate?: Nullable<DateTime>;
    recurrenceType?: Nullable<string>;
    Status: SchedulerStatus[];
    labels: string[];
    plan: WorkSpaceMaintenanceMain[];
    supportPreview: SupportPreview[];
    supportPlan: WorkSpaceSupportMain[];
    parentSchedule: Schedule[];
    subSchedule: SubSchedule[];
    CheckList: CheckList[];
    dailyOccurrenceTime?: Nullable<string>;
    timeString?: Nullable<string>;
}

export interface SubSchedule {
    id?: Nullable<number>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    targetId?: Nullable<number>;
    name?: Nullable<string>;
    trId?: Nullable<string>;
    targetLabels?: Nullable<Nullable<string>[]>;
    schedulerHandlerKey: string;
    oneTimeOccurrenceDateTime?: Nullable<LocalDateTime>;
    planStartDate?: Nullable<DateTime>;
    planEndDate?: Nullable<DateTime>;
    startDate?: Nullable<DateTime>;
    endDate?: Nullable<DateTime>;
    Status: SchedulerStatus[];
    labels?: Nullable<Nullable<string>[]>;
    plan: WorkSpaceMaintenanceMain[];
    supportPreview: SupportPreview[];
    supportPlan: WorkSpaceSupportMain[];
    parentSchedule: Schedule[];
    CheckList: CheckList[];
}

export interface SchedulerStatusMain {
    id?: Nullable<number>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    Statuses: SchedulerStatus[];
}

export interface SchedulerStatus {
    id?: Nullable<number>;
    name?: Nullable<string>;
    StatusesParent: SchedulerStatusMain[];
}

export interface Sla {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key?: Nullable<string>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId: string;
    createdBy: UserVirtualWorkSpace[];
    parentOfWorkFlow: WorkSpaceWorkFlow[];
    subSla: SubSla[];
    blockStates: WorkSpaceWorkFlowState[];
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    parentOfSla: SlaMain[];
    faultTasks: FaultTask[];
    materialRequestTasks: MaterialRequestTask[];
    issueTasks: IssueTask[];
    supportTasks: SupportTask[];
    maintenanceTasks: MaintenanceTask[];
    taskGenerals: TaskGeneral[];
    slaType: SLAType[];
    categoryProtocolCode?: Nullable<string>;
    performanceParameter?: Nullable<string>;
    performanceParameterDescription?: Nullable<string>;
    service: IssueRequestType[];
    importanceLevel: SLAImportanceLevel[];
    hysClass: SLAHYSClass[];
    hdsClass: SLAHDSClass[];
    heClass: SLAHEClass[];
    areaClass: AreaClass[];
    keClass: SLAKEClass[];
    kysClass: SLAKYSClass[];
    kdsClass: SLAKDSClass[];
    performanceParameterTitle?: Nullable<string>;
    penalty: Penalty[];
    penaltyIssueRequestType: IssueRequestType[];
    penaltyEquation: SLAPenaltyEquation[];
    BIZA?: Nullable<string>;
    m2?: Nullable<number>;
}

export interface SubSla {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    trId?: Nullable<string>;
    createdBy: UserVirtualWorkSpace[];
    parentOfSla: Sla[];
    calendarOfSubSla: SlaCalendar[];
    orderNo?: Nullable<number>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    startState: WorkSpaceWorkFlowState[];
    endState: WorkSpaceWorkFlowState[];
    time?: Nullable<string>;
    canExtendTime?: Nullable<boolean>;
    hasEscalation?: Nullable<boolean>;
    escalationTime?: Nullable<string>;
    subSlaApprover: UserGroupVirtualWorkSpace[];
    faultTasks: FaultTask[];
    materialRequestTasks: MaterialRequestTask[];
    issueTasks: IssueTask[];
    supportTasks: SupportTask[];
    maintenanceTasks: MaintenanceTask[];
    taskGenerals: TaskGeneral[];
    slaExtendedTimeApproveTasks: SlaExtendedTimeApproveTask[];
    subSlaExtendedTime: SubSlaExtendedTime[];
    subSlaType?: Nullable<string>;
}

export interface PenaltyParametersMain {
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    name?: Nullable<string>;
    tanent?: Nullable<string>;
    realm?: Nullable<string>;
    key?: Nullable<string>;
    parentRoot: WorkOrderRoot;
}

export interface SLAPenaltyEquationMain {
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    name?: Nullable<string>;
    tanent?: Nullable<string>;
    realm?: Nullable<string>;
    key?: Nullable<string>;
    parentRoot: WorkOrderRoot;
}

export interface PenaltyParameters {
    id?: Nullable<number>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    key: string;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    usageService?: Nullable<string>;
    serviceHDK?: Nullable<string>;
    biza?: Nullable<string>;
    tanent?: Nullable<string>;
    parent: PenaltyParametersMain;
}

export interface SLAPenaltyEquation {
    id?: Nullable<number>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    name?: Nullable<string>;
    equation?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    minMaxMap?: Nullable<string>;
    tanent?: Nullable<string>;
    parent: SLAPenaltyEquationMain;
    sla: Sla[];
    formulaType?: Nullable<string>;
}

export interface SlaCalendar {
    id?: Nullable<number>;
    key?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<string[]>;
    childOfSlaCalendarMain: SlaCalendarMain[];
    parentOfDay: Day[];
}

export interface SlaCalendarMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key?: Nullable<string>;
    realm?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<string[]>;
    parentOfSlaCalendar: SlaCalendar[];
}

export interface WeekdayMain {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    realm?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    default?: Nullable<boolean>;
    parentOfWeekday_en: WeekdayMain_en[];
}

export interface WeekdayMain_en {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    realm?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    default?: Nullable<boolean>;
    childOfWeekdayMain: WeekdayMain[];
    parentOfDay: Day[];
}

export interface Day {
    id?: Nullable<number>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    code?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    childOfWeekday: WeekdayMain[];
    childOfSlaCalendar: SlaCalendar[];
    parentOfWorkingHour: WorkingHours[];
}

export interface WorkingHours {
    startTime?: Nullable<LocalDateTime>;
    endTime?: Nullable<LocalDateTime>;
    childOfDay: Day[];
    id?: Nullable<number>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isAllDay?: Nullable<boolean>;
    startEndTime?: Nullable<JSON>;
}

export interface Support {
    id?: Nullable<number>;
    name?: Nullable<string>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    createdbyUsers: UserVirtualWorkSpace[];
    requestedbyUsers: UserVirtualWorkSpace[];
    currentStateStates: WorkSpaceWorkFlowState[];
    defaultStateStates: WorkSpaceWorkFlowState[];
    wocategoryWoCategories: WoCategory[];
    preveiw: SupportPreview[];
    ScheduledBy: Schedule[];
    SubSchedule: SubSchedule[];
    SupportPlan: SupportMain[];
    TaskScheduler: SubSchedule[];
    CheckListValue: CheckListValue[];
    WorkSpaceSupportMain: WorkSpaceSupportMain[];
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
}

export interface SupportMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    scopeType?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId: string;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    tags?: Nullable<Nullable<string>[]>;
    woCategory?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    WorkSpaceSupportMains: WorkSpaceSupportMain[];
    Components: ComponentsMain[];
    FacilityStructures: FacilityStructuresMain[];
    Systems: SystemsMain[];
    SupportType: SupportType[];
    prioritiy: Priority[];
    createdbyUsers: UserVirtualWorkSpace[];
    Status: SupportMainStatus[];
    Tasks: Support[];
    responsibleUser: UserVirtualWorkSpace[];
    responsibleUserVirtual: UserVirtualWorkSpace[];
}

export interface WorkSpaceSupportMain {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    workFlows: WorkSpaceWorkFlow[];
    workSpaces: WorkSpace[];
    preveiws: SupportPreview[];
    previewScheduler: Schedule[];
    supportMains: SupportMain[];
    documents: Document[];
    images: Image[];
    createdbyUsers: UserVirtualWorkSpace[];
    TaskScheduler: SubSchedule[];
    responsibleUser: UserVirtualWorkSpace[];
    responsibleUserVirtual: UserVirtualWorkSpace[];
}

export interface SupportPriority {
    id?: Nullable<number>;
    labels: string[];
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
    supportPlan: SupportMain[];
}

export interface SupportMainStatus {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    SupportPlan: SupportMain[];
    language?: Nullable<string>;
    code?: Nullable<string>;
}

export interface SupportFacilityStructures {
    FacilityStructures: FacilityStructure[];
}

export interface MaintenanceComponents {
    hasVirtualRelationComponents: Component[];
}

export interface SupportMainNode {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    realm?: Nullable<string>;
    SupportMain: SupportMain[];
}

export interface SystemsMain {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId: string;
    updatedAt?: Nullable<LocalDateTime>;
    SupportPlan: SupportMain[];
    willBeAppliedToSystem: System[];
}

export interface SupportMainStatusMain {
    id?: Nullable<number>;
    realm?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    parentOfStatuses: SupportMainStatusMain[];
    Statuses: SupportMainStatus[];
}

export interface SupportPreview {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    taskStartDate?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner: string;
    trId: string;
    updatedAt: LocalDateTime;
    WorkSpaceSupportMain: WorkSpaceSupportMain[];
    TaskScheduler: Schedule[];
}

export interface ComponentsMain {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    willBeAppliedToComponents: Component[];
    SupportPlan: SupportMain[];
}

export interface FacilityStructuresMain {
    id?: Nullable<number>;
    labels: string[];
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    SupportPlan: SupportMain[];
    willBeAppliedToFacilityStructures: FacilityStructure[];
}

export interface TaskSequence {
    id?: Nullable<number>;
    taskSequence?: Nullable<Nullable<number>[]>;
}

export interface IssueSequence {
    id?: Nullable<number>;
    issueSequence?: Nullable<Nullable<number>[]>;
}

export interface FaultSequence {
    id?: Nullable<number>;
    faultSequence?: Nullable<Nullable<number>[]>;
}

export interface SupportSequence {
    id?: Nullable<number>;
    supportSequence?: Nullable<Nullable<number>[]>;
}

export interface MaterialRequestSequence {
    id?: Nullable<number>;
    materialRequestSequence?: Nullable<Nullable<number>[]>;
}

export interface AdditionalSupportSequence {
    id?: Nullable<number>;
    additionalSupportSequence?: Nullable<Nullable<number>[]>;
}

export interface MaintenanceSequence {
    id?: Nullable<number>;
    maintenanceSequence?: Nullable<Nullable<number>[]>;
}

export interface EscalationSequence {
    id?: Nullable<number>;
    escalationSequence?: Nullable<Nullable<number>[]>;
}

export interface ComplaintSequence {
    id?: Nullable<number>;
    complaintSequence?: Nullable<Nullable<number>[]>;
}

export interface TaskCommon {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
    slaType?: Nullable<SlaTypeEnum>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted: boolean;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    appointmentDate?: Nullable<LocalDateTime>;
    dueDate?: Nullable<LocalDateTime>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    timeZone: string;
    rootCauseDescription?: Nullable<string>;
    isHelpDesk?: Nullable<boolean>;
    priority: Priority[];
    requestType: RequestType[];
    woCategory: WoCategory[];
    rootCause: RootCause[];
    supportWoCategory: SupportWoCategory[];
    supportType: SupportType[];
    issueRequestType: IssueRequestType[];
    additionalSupportRequestType: AdditionalSupportRequestType[];
    note: Note[];
    effort: Effort[];
    originiatedBy: TaskGeneral[];
    templatedBy: TaskType[];
    createdBy: UserVirtualWorkSpace[];
    requestedBy: UserVirtualWorkSpace[];
    requestedComponents: ComponentVirtualTask[];
    requestedSpaces: FacilityStructureVirtualTask[];
    usedSpareOf: Spare[];
    usedResourcesOf: Resource[];
    requestedSpareOf: Spare[];
    requestedResourcesOf: Resource[];
    deliveredSpareOf: Spare[];
    deliveredResourcesOf: Resource[];
    workSpace: WorkSpace[];
    workSpaceParentOf: WorkSpace[];
    project: Project[];
    folder: Folder[];
    depended_on: WorkSpaceWorkFlow[];
    currentState: WorkSpaceWorkFlowState[];
    defaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    subSlaOut: SubSla[];
    fromIntegration?: Nullable<boolean>;
    integrationSource?: Nullable<string>;
    integrationCode?: Nullable<string>;
    integrationTransactionId?: Nullable<string>;
    referenceId: OtherSystemInfo[];
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
    call: Call[];
    otherCall: Call[];
    disputeCall: Call[];
    completedBy: UserVirtualWorkSpace;
    completedByGroup: UserGroupVirtualWorkSpace;
    canceledBy: UserVirtualWorkSpace;
    canceledByRequester?: Nullable<boolean>;
    isIdentityCardTask?: Nullable<boolean>;
}

export interface FaultTask {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    appointmentDate: LocalDateTime;
    dueDate: LocalDateTime;
    name: string;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    createdBy: UserVirtualWorkSpace;
    originiatedBy: MaterialRequestTask[];
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    priority: Priority[];
    requestType: RequestType[];
    woCategory: WoCategory[];
    requestedBy: UserVirtualWorkSpace;
    requestedComponents: ComponentVirtualTask[];
    requestedSpaces: FacilityStructureVirtualTask[];
    usedSpare: Spare[];
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
    completedBy: UserVirtualWorkSpace;
    completedByGroup: UserGroupVirtualWorkSpace;
    parent: WorkSpace[];
    dependedOn: WorkFlow[];
    currrentState: State[];
    defaultState: State[];
}

export interface MaterialRequestTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    originiatedBy: FaultTask[];
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    documents: Document[];
    images: Image[];
    requestedspareofSpares: Spare[];
    deliveredSpares: Spare[];
    requestedResourcesOf: Resource[];
    deliveredResourcesOf: Resource[];
    createdBy: UserVirtualWorkSpace;
    requestedBy: UserVirtualWorkSpace;
    originatedFrom: TaskGeneral[];
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface IssueTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    originiatedBy: FaultTask[];
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    createdBy: UserVirtualWorkSpace;
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface AdditionalSupportTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    createdBy: UserVirtualWorkSpace;
    usedResources: Resource[];
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface SlaExtendedTimeApproveTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    originiatedBy: TaskGeneral[];
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    subSla: SubSla[];
    createdBy: UserVirtualWorkSpace;
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface SupportTask {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    appointmentDate: LocalDateTime;
    dueDate: LocalDateTime;
    name?: Nullable<string>;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    createdBy: UserVirtualWorkSpace;
    originiatedBy: MaterialRequestTask[];
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    priority: Priority[];
    requestType: RequestType[];
    woCategory: WoCategory[];
    requestedBy: UserVirtualWorkSpace;
    requestedComponents: ComponentVirtualTask[];
    requestedSpaces: FacilityStructureVirtualTask[];
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface TaskGeneral {
    id?: Nullable<number>;
    key?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
    slaType?: Nullable<SlaTypeEnum>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    name?: Nullable<string>;
    description?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    timeZone?: Nullable<string>;
    rootCauseDescription?: Nullable<string>;
    isHelpDesk?: Nullable<boolean>;
    sla: Sla[];
    subSla: SubSla[];
    subSlaOut: SubSla[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    parentWorkSpace: WorkSpace[];
    workSpace: WorkSpace[];
    project: Project[];
    folder: Folder[];
    priority: Priority[];
    requestType: RequestType[];
    woCategory: WoCategory[];
    rootCause: RootCause[];
    issueRequestType: IssueRequestType[];
    additionalSupportRequestType: AdditionalSupportRequestType[];
    referenceId: OtherSystemInfo[];
    requestedBy: UserVirtualWorkSpace;
    requestedComponents: ComponentVirtualTask[];
    requestedSpaces: FacilityStructureVirtualTask[];
    createdBy: UserVirtualWorkSpace;
    taskType: TaskType[];
    effort: Effort[];
    usedSpareParts: Spare[];
    usedResourcesParts: Resource[];
    notes: Note[];
    requestedMaterials: MaterialRequestTask[];
    documents: Document[];
    images: Image[];
    originatedBy: TaskGeneral[];
    originatedByIn: TaskGeneral[];
    originatedByCheckList: CheckListValue[];
    requestedspareofSpares: Spare[];
    requestedResourcesOf: Resource[];
    deliveredspareofSpares: Spare[];
    deliveredResourcesOf: Resource[];
    checklists: CheckListValue[];
    subSchedule: SubSchedule[];
    subSlaExtendedTime: SubSlaExtendedTime[];
    selectedState?: Nullable<number>;
    selectedStateName?: Nullable<string>;
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
    call: Call[];
    otherCall: Call[];
    disputeCall: Call[];
    completedBy: UserVirtualWorkSpace;
    completedByGroup: UserGroupVirtualWorkSpace;
    canceledBy: UserVirtualWorkSpace;
    canceledByRequester?: Nullable<boolean>;
    isIdentityCardTask?: Nullable<boolean>;
}

export interface SubSlaExtendedTime {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    time?: Nullable<string>;
    deliveredTime?: Nullable<string>;
    requestedAt?: Nullable<LocalDateTime>;
    subSla: SubSla;
    requestedGroupBy: UserGroupVirtualWorkSpace;
    requestedUserBy: UserVirtualWorkSpace;
    task: TaskGeneral;
}

export interface Note {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdDate?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    note?: Nullable<string>;
    noteDate?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    updatedDate?: Nullable<LocalDateTime>;
    owner: UserVirtualWorkSpace[];
    deletedBy: UserVirtualWorkSpace[];
    hasStateChange: WorkSpaceWorkFlowState[];
}

export interface TaskTypeTr {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    language?: Nullable<string>;
    realm?: Nullable<string>;
    childs: TaskType[];
}

export interface TaskTypeEn {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    language?: Nullable<string>;
    realm?: Nullable<string>;
    childs: TaskType[];
}

export interface TaskType {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    language?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdAtDate?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    type?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    updatedAtDate?: Nullable<string>;
    taskTypeDependedOnMainWorkFlow: WorkSpaceWorkFlow[];
    workFlowsWorkflowTaskType: WorkSpaceWorkFlow[];
    childs: TaskTypeProperty[];
    parentOfTr: TaskTypeTr[];
    parentOfEn: TaskTypeEn[];
    trustedTemplatedBy?: Nullable<Nullable<number>[]>;
}

export interface TaskTypeProperty {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdAtDate?: Nullable<string>;
    foreignUrl?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    kafkaEvent?: Nullable<string>;
    key?: Nullable<string>;
    language?: Nullable<string>;
    multiLabel?: Nullable<boolean>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
    type?: Nullable<string>;
    uniqueRel?: Nullable<boolean>;
    updatedAt?: Nullable<LocalDateTime>;
    updatedAtDate?: Nullable<string>;
    urlType?: Nullable<string>;
    variableName?: Nullable<string>;
    nodePropArray?: Nullable<Nullable<string>[]>;
    relNodeLabel?: Nullable<string>;
    relParentNodeLabel?: Nullable<string>;
    relatedNode?: Nullable<Nullable<string>[]>;
    parent: TaskType[];
}

export interface ExceptedTimeRemainingDurationStatFlag {
    expectedSubSlaEndTime?: Nullable<LocalDateTime>;
    remainingRealTime?: Nullable<number>;
    isPassiveTime?: Nullable<boolean>;
    remainingTotalTime?: Nullable<number>;
}

export interface MaintenanceTask {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    owner?: Nullable<string>;
    key: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDisplay: boolean;
    canDelete: boolean;
    createdAt: LocalDateTime;
    updatedAt: LocalDateTime;
    createdAtDate: string;
    updatedAtDate: string;
    trId: string;
    parentWorkSpace: WorkSpace[];
    name: string;
    description?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    templatedBy: TaskType[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    sla: Sla[];
    subSla: SubSla[];
    createdBy: UserVirtualWorkSpace;
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface OutSourceTask {
    id?: Nullable<number>;
    key?: Nullable<string>;
    labels?: Nullable<Nullable<string>[]>;
    outSourceTaskId?: Nullable<string>;
    taskNo?: Nullable<number>;
    taskCode?: Nullable<string>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    name?: Nullable<string>;
    description?: Nullable<string>;
    appointmentDate?: Nullable<LocalDateTime>;
    createdAt: LocalDateTime;
    updatedAt?: Nullable<LocalDateTime>;
    timeZone: string;
    sla: Sla[];
    subSla: SubSla[];
    subSlaOut: SubSla[];
    workSpaceDependedOn: WorkSpaceWorkFlow[];
    workSpaceCurrrentState: WorkSpaceWorkFlowState[];
    workSpaceDefaultState: WorkSpaceWorkFlowState[];
    parentWorkSpace: WorkSpace[];
    workSpace: WorkSpace[];
    project: Project[];
    folder: Folder[];
    priority: Priority[];
    requestType: RequestType[];
    woCategory: WoCategory[];
    rootCause: RootCause[];
    issueRequestType: IssueRequestType[];
    additionalSupportRequestType: AdditionalSupportRequestType[];
    requestedBy: UserVirtualWorkSpace;
    requestedComponents: ComponentVirtualTask[];
    requestedSpaces: FacilityStructureVirtualTask[];
    createdBy: UserVirtualWorkSpace;
    taskType: TaskType[];
    effort: Effort[];
    usedSpareParts: Spare[];
    usedResourcesParts: Resource[];
    notes: Note[];
    requestedMaterials: MaterialRequestTask[];
    documents: Document[];
    originatedBy: OutSourceTask[];
    originatedByIn: OutSourceTask[];
    originatedByCheckList: CheckListValue[];
    requestedspareofSpares: Spare[];
    requestedResourcesOf: Resource[];
    deliveredspareofSpares: Spare[];
    deliveredResourcesOf: Resource[];
    checklists: CheckListValue[];
    subSchedule: SubSchedule[];
    finished?: Nullable<boolean>;
    rejected?: Nullable<boolean>;
}

export interface WorkSpaceWorkFlowMain {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    createdBy?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    workSpacesParentOf: WorkSpace[];
    parentOfWorkFlows: WorkSpaceWorkFlow[];
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    rootParentOf: WorkOrderRoot[];
}

export interface WorkSpaceWorkFlow {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    className?: Nullable<string>;
    default?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    code?: Nullable<string>;
    description?: Nullable<string>;
    referenceId?: Nullable<number>;
    parentOfCancelledStates: WorkSpaceWorkFlowCancelledStates[];
    parentOfDeferredStates: WorkSpaceWorkFlowDeferredStates[];
    parentOfDoneStates: WorkSpaceWorkFlowDoneStates[];
    parentOfWorkingStates: WorkSpaceWorkFlowWorkingStates[];
    parentOfMainStates: WorkSpaceWorkFlowMainStates[];
    workFlowsParentOf: WorkSpaceWorkFlowMain[];
    taskType: TaskType[];
    slas: Sla[];
    sourceWorkFlow: WorkSpaceWorkFlow[];
}

export interface WorkSpaceWorkFlowState {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    canDelete: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    isDefault?: Nullable<boolean>;
    isFinalState?: Nullable<boolean>;
    willAllowedRejectStateStates: WorkSpaceWorkFlowState[];
    statesWillAllowedRejectState: WorkSpaceWorkFlowState[];
    nextStateStates: WorkSpaceWorkFlowState[];
    statesNextState: WorkSpaceWorkFlowState[];
    maintenanceCurrentState: Maintenance[];
    maintenanceDefaultState: Maintenance[];
    supportCurrentState: Support[];
    supportDefaultState: Support[];
    maintenanceTaskCurrentState: MaintenanceTask[];
    maintenanceTaskDefaultState: MaintenanceTask[];
    supportTaskCurrentState: SupportTask[];
    supportTaskDefaultState: SupportTask[];
    issueCurrentState: IssueTask[];
    issueDefaultState: IssueTask[];
    additionalSupportCurrentState: AdditionalSupportTask[];
    additionalSupportDefaultState: AdditionalSupportTask[];
    faultCurrentState: FaultTask[];
    faultDefaultState: FaultTask[];
    materialRequestCurrentState: MaterialRequestTask[];
    materialRequestDefaultState: MaterialRequestTask[];
    currentState: TaskGeneral[];
    defaultState: TaskGeneral[];
    willApproveByUserGroups: UserGroupVirtualWorkSpace[];
    willAssignToUserGroups: UserGroupVirtualWorkSpace[];
    doneStatesParentOf: WorkSpaceWorkFlowDoneStates[];
    workingStatesParentOf: WorkSpaceWorkFlowWorkingStates[];
    deferredStatesParentOf: WorkSpaceWorkFlowDeferredStates[];
    cancelledStatesParentOf: WorkSpaceWorkFlowCancelledStates[];
    mainStatesParentOf: WorkSpaceWorkFlowMainStates[];
    statesTaskNextState: WorkSpaceWorkFlowState[];
    taskNextStateStates: WorkSpaceWorkFlowState[];
    assignedUser: UserVirtualWorkSpace[];
    rejectedByUser: UserVirtualWorkSpace[];
    approvedByUser: UserVirtualWorkSpace[];
    rejectedByGroup: UserGroupVirtualWorkSpace[];
    approvedByGroup: UserGroupVirtualWorkSpace[];
    slasOfblockState: Sla[];
    assignedUserFilteredByTaskWhichOnUser?: Nullable<Nullable<UserVirtualWorkSpace>[]>;
    isDMN?: Nullable<boolean>;
    isSubSlaTimeExtentionState?: Nullable<boolean>;
    referenceId?: Nullable<number>;
    sourceWorkState: WorkSpaceWorkFlowState[];
    isAutoAssign?: Nullable<boolean>;
    hasAutoNote?: Nullable<boolean>;
    isRequestTypeEditable?: Nullable<boolean>;
    isAllowRelatedIssueCreation?: Nullable<boolean>;
    defaultRootCause: RootCause[];
    isExcluded?: Nullable<boolean>;
    stateColor?: Nullable<string>;
    isRelatedIssueTargetState?: Nullable<boolean>;
    isIdentityCardState?: Nullable<boolean>;
    canceledState?: Nullable<boolean>;
    isAnnex22State?: Nullable<boolean>;
}

export interface WorkSpaceWorkFlowDoneStates {
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    parentOfStates: WorkSpaceWorkFlowState[];
    workFlowsParentOf: WorkSpaceWorkFlow[];
    referenceId?: Nullable<number>;
}

export interface WorkSpaceWorkFlowDeferredStates {
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    parentOfStates: WorkSpaceWorkFlowState[];
    workFlowsParentOf: WorkSpaceWorkFlow[];
    referenceId?: Nullable<number>;
}

export interface WorkSpaceWorkFlowCancelledStates {
    id?: Nullable<number>;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    parentOfStates: WorkSpaceWorkFlowState[];
    workFlowsParentOf: WorkSpaceWorkFlow[];
    referenceId?: Nullable<number>;
}

export interface WorkSpaceWorkFlowWorkingStates {
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    parentOfStates: WorkSpaceWorkFlowState[];
    workFlowsParentOf: WorkSpaceWorkFlow[];
    referenceId?: Nullable<number>;
}

export interface WorkSpaceWorkFlowMainStates {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    parentOfStates: WorkSpaceWorkFlowState[];
    workFlowsParentOf: WorkSpaceWorkFlow[];
    referenceId?: Nullable<number>;
}

export interface WorkSpace {
    id?: Nullable<number>;
    labels: string[];
    canDelete: boolean;
    canDisplay: boolean;
    classifiedByWorkSpaceType: WorkSpaceType[];
    copiedFromProjectType: ProjectType[];
    createdByUser: UserVirtualWorkSpace[];
    hasMemberUsers: UserVirtualWorkSpace[];
    isDefaultOfUsers: UserVirtualWorkSpace[];
    usingWorkspaceAsUserGroupUserGroups: UserGroupVirtualWorkSpace[];
    workflows: WorkSpaceWorkFlowMain[];
    WorkSpaceMaintenanceMains: WorkSpaceMaintenanceMain[];
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name: string;
    owner?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isArchived?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    parentOfWorkSpace: WorkSpaceMain[];
    tasks: TaskGeneral[];
    taskTypes: TaskType[];
    timezone?: Nullable<string>;
    category?: Nullable<string>;
    documents: Document[];
    DMN2: DMN2[];
    workSpaceEnvironments: WorkSpaceEnvironment;
}

export interface UserGroupVirtualWorkSpace {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete: boolean;
    createdAt: LocalDateTime;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    key?: Nullable<string>;
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    updatedAt?: Nullable<LocalDateTime>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    statesWillApproveBy: WorkSpaceWorkFlowState[];
    statesWillAssignTo: WorkSpaceWorkFlowState[];
    hasMemberUsers: UserVirtualWorkSpace[];
    workSpacesUsingWorkspaceAsUserGroup: WorkSpace[];
    userGroupForSubSlaOut: UserGroupVirtualWorkSpace[];
    userGroupForSubSlaIn: UserGroupVirtualWorkSpace[];
    approverForSubSla: SubSla[];
    email?: Nullable<string>;
    issueRequestType: IssueRequestType[];
    isDefault?: Nullable<boolean>;
    hasGroupAdminUsers: UserVirtualWorkSpace[];
}

export interface Folder {
    id?: Nullable<number>;
    labels: string[];
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    description: string;
    folderType: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isPublic: boolean;
    key: string;
    name: string;
    owner: string;
    tag: Nullable<string>[];
    updatedAt: LocalDateTime;
    workSpaceParentOf: WorkSpace[];
    projectParentOf: Project[];
    folderParentOf: Folder[];
    usingFolderAsUserGroupUserGroups: UserGroupVirtualWorkSpace[];
    hasMemberUsers: UserVirtualWorkSpace[];
    workSpace?: Nullable<number>;
    documents: Document[];
}

export interface Project {
    id?: Nullable<number>;
    labels: string[];
    canDelete: boolean;
    canDisplay: boolean;
    createdAt: LocalDateTime;
    description: string;
    folderType: string;
    isActive: boolean;
    isDeleted?: Nullable<boolean>;
    isCanceled: boolean;
    isPublic: boolean;
    key: string;
    name: string;
    owner: string;
    tag: Nullable<string>[];
    updatedAt: LocalDateTime;
    startDate: LocalDateTime;
    dueDate: LocalDateTime;
    workSpaceParentOf: WorkSpace[];
    projectParentOf: Project[];
    folderParentOf: Folder[];
    usingProjectAsUserGroupUserGroups: UserGroupVirtualWorkSpace[];
    hasMemberUsers: UserVirtualWorkSpace[];
    workSpace?: Nullable<number>;
    documents: Document[];
}

export interface UserVirtualWorkSpace {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    canDelete?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    userName?: Nullable<string>;
    referenceId?: Nullable<string>;
    referenceLabel?: Nullable<Nullable<string>[]>;
    url?: Nullable<string>;
    urlType?: Nullable<string>;
    type?: Nullable<string>;
    userGroupsHasMember: UserGroupVirtualWorkSpace[];
    workSpacesHasMember: WorkSpace[];
    workSpacesIsDefaultOf: WorkSpace[];
    statesAssignedto: WorkSpaceWorkFlowState[];
    userOriginal?: Nullable<JSON>;
    nameOriginal?: Nullable<string>;
    faultsCreatedby: FaultTask[];
    faultsHasVirtualRelation: FaultTask[];
    faultsRequestedby: FaultTask[];
    parentOfUser: UserMain;
    spareAdderUsersForRequest: Spare[];
    spareAdderUsersForDeliver: Spare[];
    spareAdderUsersForUse: Spare[];
    resourcesAdderUsersForRequest: Resource[];
    resourcesAdderUsersForDeliver: Resource[];
    resourcesAdderUsersForUse: Resource[];
    deliveredMaterials: UserMaterialDeliverDetail[];
    usedMaterials: UserMaterialUseDetail[];
    isSystemUser?: Nullable<boolean>;
    tanent?: Nullable<string>;
    completedBy: TaskGeneral[];
    defaultLocation: FacilityStructureVirtualTask[];
}

export interface Message {
    status?: Nullable<number>;
    message?: Nullable<string>;
}

export interface RegulationProperties {
    description?: Nullable<string>;
    className?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    id?: Nullable<string>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    canDisplay?: Nullable<boolean>;
    name?: Nullable<string>;
}

export interface SchedulerProperties {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    foreignUrl?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    key?: Nullable<string>;
    name?: Nullable<string>;
    owner?: Nullable<string>;
    trId?: Nullable<string>;
}

export interface Scheduler {
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    properties?: Nullable<SchedulerProperties>;
}

export interface TaskMainType {
    user?: Nullable<User>;
    userGroup?: Nullable<UserGroup>;
    calendar?: Nullable<Calendar>;
    state?: Nullable<State>;
    task?: Nullable<Task>;
    workspace?: Nullable<Workspace>;
}

export interface User {
    createdAt?: Nullable<LocalDateTime>;
    urlType?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    url?: Nullable<string>;
    referenceId?: Nullable<string>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    referenceLabel?: Nullable<Nullable<string>[]>;
}

export interface UserGroup {
    createdAt?: Nullable<LocalDateTime>;
    urlType?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    url?: Nullable<string>;
    referenceId?: Nullable<string>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    referenceLabel?: Nullable<Nullable<string>[]>;
}

export interface TotalCount {
    low?: Nullable<number>;
    high?: Nullable<number>;
}

export interface Calendar {
    start?: Nullable<string>;
    end?: Nullable<string>;
    title?: Nullable<string>;
}

export interface NextStates {
    canDisplay?: Nullable<boolean>;
    description?: Nullable<string>;
    className?: Nullable<string>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isActive?: Nullable<boolean>;
    isDefault?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isFinalState?: Nullable<boolean>;
    mainStateId?: Nullable<string>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface TaskRequestType {
    id?: Nullable<number>;
    name?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface CreatedBy {
    id?: Nullable<string>;
    name?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface RequestedSpaces {
    id?: Nullable<string>;
    name?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface RequestedBy {
    id?: Nullable<string>;
    name?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface Task {
    owner?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    dueDate?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    appointmentDate?: Nullable<LocalDateTime>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    id?: Nullable<number>;
    templatedBy?: Nullable<string>;
    user_firstName_lastName?: Nullable<string>;
    user?: Nullable<string>;
    userId?: Nullable<string>;
    priority?: Nullable<Priority>;
    requestType?: Nullable<TaskRequestType>;
    createdBy?: Nullable<CreatedBy>;
    requestedSpaces?: Nullable<RequestedSpaces>;
    requestedBy?: Nullable<RequestedBy>;
    labels?: Nullable<Nullable<string>[]>;
}

export interface Workspace {
    owner?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    isArchived?: Nullable<boolean>;
    name?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    key?: Nullable<string>;
    updatedAt?: Nullable<LocalDateTime>;
    id?: Nullable<number>;
    labels?: Nullable<Nullable<string>[]>;
    workflows?: Nullable<Nullable<number>[]>;
    tag?: Nullable<Nullable<string>[]>;
}

export interface EffortMainType {
    id?: Nullable<number>;
    label?: Nullable<Nullable<string>[]>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    effortDuration?: Nullable<string>;
    description?: Nullable<string>;
    effortType?: Nullable<string>;
    user?: Nullable<string>;
}

export interface SpareMainType {
    id?: Nullable<string>;
    name?: Nullable<string>;
    amount?: Nullable<string>;
    measurementUnit?: Nullable<string>;
    totalAmount?: Nullable<string>;
    materialUsedDate?: Nullable<LocalDateTime>;
    user?: Nullable<string>;
    label?: Nullable<Nullable<string>[]>;
}

export interface NoteMainType {
    id?: Nullable<string>;
    name?: Nullable<string>;
    taskMainObject?: Nullable<TaskMainObject>;
    noteDate?: Nullable<LocalDateTime>;
    user?: Nullable<string>;
}

export interface DocumentMainType {
    id?: Nullable<string>;
    name?: Nullable<string>;
    taskMainObject?: Nullable<TaskMainObject>;
}

export interface TaskMainObject {
    owner?: Nullable<string>;
    key?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
}

export interface ResponseObject {
    success?: Nullable<boolean>;
}

export interface TaskType_tr {
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    language?: Nullable<string>;
    childs: TaskType[];
}

export interface TaskType_en {
    labels?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    language?: Nullable<string>;
    childs: TaskType[];
}

export interface NodeMainProperties {
    key?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    description?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isCanceled?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    className?: Nullable<string>;
    default?: Nullable<boolean>;
}

export interface WorkFlowProperties {
    workSpaceId?: Nullable<string>;
    taskTypeCode?: Nullable<string>;
}

export interface WorkflowState {
    workflowId: number;
    states: StateV2[];
}

export interface WorkSpaceState {
    workSpaceId: number;
    states: StateV2[];
}

export interface StateV2 {
    id: number;
    name: string;
}

export type LocalDateTime = any;
export type JSON = any;
export type IntOrString = any;
export type Upload = any;
export type DateTime = any;
type Nullable<T> = T | null;

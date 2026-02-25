
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum TransactionStatusEnum {
    SUCCESS = "SUCCESS",
    FAIL = "FAIL"
}

export interface CreateEmailTemplateInput {
    name?: Nullable<string>;
}

export interface UpdateEmailTemplateInput {
    templateJson?: Nullable<string>;
    key?: Nullable<string>;
}

export interface DeleteEmailTemplateInput {
    key?: Nullable<string>;
}

export interface GetEmailTemplateInput {
    id?: Nullable<number>;
}

export interface GetEmailTemplateByKeyInput {
    key?: Nullable<string>;
}

export interface CreateMobileNotificationTemplateInput {
    name?: Nullable<string>;
    title?: Nullable<string>;
    description?: Nullable<string>;
}

export interface UpdateMobileNotificationTemplateInput {
    title?: Nullable<string>;
    description?: Nullable<string>;
    key?: Nullable<string>;
}

export interface DeleteMobileNotificationTemplateInput {
    key?: Nullable<string>;
}

export interface GetMobileNotificationTemplateInput {
    id?: Nullable<number>;
}

export interface SendSmsInput {
    phone: string;
    content: string;
    person: string;
    periodUid?: Nullable<string>;
    personUid?: Nullable<string>;
}

export interface SmsLogsFilterInput {
    phone?: Nullable<string>;
    person?: Nullable<string>;
    status?: Nullable<string>;
    dateFrom?: Nullable<string>;
    dateTo?: Nullable<string>;
    periodUid?: Nullable<string>;
    personUid?: Nullable<string>;
}

export interface PaginationInput {
    limit?: Nullable<number>;
    offset?: Nullable<number>;
}

export interface IMutation {
    createEmailTemplate(input: CreateEmailTemplateInput): Nullable<Nullable<EmailTemplate>[]> | Promise<Nullable<Nullable<EmailTemplate>[]>>;
    updateEmailTemplate(input: UpdateEmailTemplateInput): Nullable<Nullable<EmailTemplate>[]> | Promise<Nullable<Nullable<EmailTemplate>[]>>;
    deleteEmailTemplate(input: DeleteEmailTemplateInput): Nullable<Nullable<EmailTemplate>[]> | Promise<Nullable<Nullable<EmailTemplate>[]>>;
    createMobileNotificationTemplate(input: CreateMobileNotificationTemplateInput): Nullable<Nullable<MobileNotificationTemplate>[]> | Promise<Nullable<Nullable<MobileNotificationTemplate>[]>>;
    updateMobileNotificationTemplate(input: UpdateMobileNotificationTemplateInput): Nullable<Nullable<MobileNotificationTemplate>[]> | Promise<Nullable<Nullable<MobileNotificationTemplate>[]>>;
    deleteMobileNotificationTemplate(input: DeleteMobileNotificationTemplateInput): Nullable<Nullable<MobileNotificationTemplate>[]> | Promise<Nullable<Nullable<MobileNotificationTemplate>[]>>;
    sendSms(input: SendSmsInput): Nullable<SendSmsResponse> | Promise<Nullable<SendSmsResponse>>;
}

export interface IQuery {
    getEmailTemplate(input: GetEmailTemplateInput): Nullable<Nullable<EmailTemplate>[]> | Promise<Nullable<Nullable<EmailTemplate>[]>>;
    x(): Nullable<boolean> | Promise<Nullable<boolean>>;
    getMobileNotificationTemplate(input: GetMobileNotificationTemplateInput): Nullable<Nullable<MobileNotificationTemplate>[]> | Promise<Nullable<Nullable<MobileNotificationTemplate>[]>>;
    getSmsLogs(filter?: Nullable<SmsLogsFilterInput>, pagination?: Nullable<PaginationInput>): Nullable<SmsLogsConnection> | Promise<Nullable<SmsLogsConnection>>;
}

export interface VirtualUserMain {
    uid: string;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    trId?: Nullable<string>;
    User: VirtualUser[];
}

export interface VirtualUser {
    uid: string;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    trId?: Nullable<string>;
    referenceId?: Nullable<string>;
    targetNodeType?: Nullable<string>;
    targetServiceName?: Nullable<string>;
    Device: Device[];
}

export interface ParentOfProperties {
    isDeleted?: Nullable<boolean>;
    id?: Nullable<number>;
}

export interface HasVirtualRelationProperties {
    isDeleted: boolean;
    id?: Nullable<number>;
}

export interface Virtual {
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
    usingByHasVirtual: EmailTemplate[];
}

export interface EmailTemplate {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    description?: Nullable<string>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    templateKeys?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    templateJson: string;
    updatedAt?: Nullable<DateTime>;
    emailTemplateMain: EmailTemplateMain[];
    emailTemplateUsingBy: Virtual[];
}

export interface EmailTemplateMain {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    labels?: Nullable<string[]>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<string[]>;
    updatedAt?: Nullable<DateTime>;
    parentOfEmailTemplate: EmailTemplate[];
}

export interface MobileNotificationTemplate {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    className?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    templateKeys?: Nullable<Nullable<string>[]>;
    name?: Nullable<string>;
    title?: Nullable<string>;
    description?: Nullable<string>;
    updatedAt?: Nullable<DateTime>;
    mobileNotificationTemplateMain: MobileNotificationTemplateMain[];
}

export interface MobileNotificationTemplateMain {
    id?: Nullable<number>;
    canDelete?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    createdAt?: Nullable<DateTime>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    key?: Nullable<string>;
    labels?: Nullable<string[]>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    tag?: Nullable<string[]>;
    updatedAt?: Nullable<DateTime>;
    parentOfMobileNotificationTemplate: MobileNotificationTemplate[];
}

export interface DeviceMain {
    uid: string;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    trId?: Nullable<string>;
    Device: Device[];
}

export interface Device {
    uid: string;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    trId?: Nullable<string>;
    device_model?: Nullable<string>;
    device_brand?: Nullable<string>;
    device_ip?: Nullable<string>;
    device_os?: Nullable<string>;
    device_os_version?: Nullable<string>;
    app_version?: Nullable<string>;
    push_token?: Nullable<string>;
    User: VirtualUser[];
    DeviceMain?: Nullable<DeviceMain>;
}

export interface SendSmsResponse {
    result?: Nullable<SmsSendResult>;
    success: boolean;
    message: string;
    statusCode: number;
}

export interface SmsSendResult {
    status: string;
    message: string;
    person: string;
    periodUid?: Nullable<string>;
    personUid?: Nullable<string>;
}

export interface SmsAuditLog {
    to?: Nullable<string>;
    content?: Nullable<string>;
    person?: Nullable<string>;
    periodUid?: Nullable<string>;
    personUid?: Nullable<string>;
    status?: Nullable<string>;
    message?: Nullable<string>;
    createdAt?: Nullable<string>;
}

export interface SmsLogsConnection {
    items: SmsAuditLog[];
    total: number;
    limit: number;
    offset: number;
}

export type DateTime = any;
export type LocalDateTime = any;
type Nullable<T> = T | null;

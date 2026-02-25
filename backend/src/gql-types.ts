
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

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

export interface IMutation {
    createForm(createFormInput: CreateFormInput): Nullable<Form> | Promise<Nullable<Form>>;
    updateForm(updateFormInput: UpdateFormInput): Nullable<Form> | Promise<Nullable<Form>>;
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

export type LocalDateTime = any;
export type JSON = any;
type Nullable<T> = T | null;

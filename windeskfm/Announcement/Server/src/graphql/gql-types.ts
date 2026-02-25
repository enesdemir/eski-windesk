
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum UpdateAnnouncementTypeEnum {
    UPDATE = "UPDATE",
    DELETE = "DELETE"
}

export interface CreateAnnouncementInput {
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    announcementStatus?: Nullable<string>;
}

export interface AddIntegrationToAnnouncementInput {
    id: string;
    integrationIDs: Nullable<string>[];
}

export interface CreateAnnouncementIntegrationInput {
    type?: Nullable<string>;
    createAnnouncementWintegrationUrl?: Nullable<string>;
    updateAnnouncementWintegrationUrl?: Nullable<string>;
    description?: Nullable<string>;
}

export interface UpdateAnnouncementIntegrationDto {
    type?: Nullable<string>;
    createAnnouncementWintegrationUrl?: Nullable<string>;
    updateAnnouncementWintegrationUrl?: Nullable<string>;
    description?: Nullable<string>;
}

export interface UpdateAnnouncementIntegrationInput {
    id?: Nullable<string>;
    payload?: Nullable<UpdateAnnouncementIntegrationDto>;
}

export interface UpdateAnnouncementPayload {
    title?: Nullable<string>;
    description?: Nullable<string>;
    startDate?: Nullable<string>;
    endDate?: Nullable<string>;
    announcementStatus?: Nullable<string>;
    updateAnnouncementTypeEnum: UpdateAnnouncementTypeEnum;
}

export interface UpdateAnnouncementInput {
    id?: Nullable<string>;
    payload?: Nullable<UpdateAnnouncementPayload>;
}

export interface Announcement {
    id?: Nullable<number>;
    labels?: Nullable<string[]>;
    title?: Nullable<string>;
    description?: Nullable<string>;
    startDate?: Nullable<string>;
    endDate?: Nullable<string>;
    announcementMain: AnnouncementMain[];
    announcementIntegration: AnnouncementIntegration[];
    externalNode?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    trId?: Nullable<string>;
    createdAt?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    updatedAt?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    announcementStatus?: Nullable<string>;
    transactionId?: Nullable<string>;
}

export interface AnnouncementMain {
    id?: Nullable<number>;
    isDeleted: boolean;
    realm: string;
    labels: string[];
    announcement: Announcement[];
}

export interface AnnouncementIntegrationMain {
    id?: Nullable<number>;
    isDeleted: boolean;
    realm: string;
    labels?: Nullable<string[]>;
    announcementIntegration: AnnouncementIntegration[];
}

export interface AnnouncementIntegration {
    id?: Nullable<number>;
    isDeleted: boolean;
    labels?: Nullable<string[]>;
    isActive?: Nullable<boolean>;
    description?: Nullable<string>;
    trId?: Nullable<string>;
    createdAt?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    tag?: Nullable<Nullable<string>[]>;
    key?: Nullable<string>;
    type?: Nullable<string>;
    updatedAt?: Nullable<string>;
    canDisplay?: Nullable<boolean>;
    createAnnouncementWintegrationUrl: string;
    updateAnnouncementWintegrationUrl: string;
    announcementIntegrationMain: AnnouncementIntegrationMain[];
    announcement: Announcement[];
    transactionId?: Nullable<string>;
}

export interface IMutation {
    createAnnouncement(createAnnouncementInput: CreateAnnouncementInput): Announcement[] | Promise<Announcement[]>;
    updateAnnouncement(updateAnnouncementInput: UpdateAnnouncementInput): Announcement[] | Promise<Announcement[]>;
    createAnnouncementIntegration(createAnnouncementIntegrationInput: CreateAnnouncementIntegrationInput): AnnouncementIntegration[] | Promise<AnnouncementIntegration[]>;
    updateAnnouncementIntegration(updateAnnouncementIntegrationInput: UpdateAnnouncementIntegrationInput): AnnouncementIntegration[] | Promise<AnnouncementIntegration[]>;
    addIntegrationToAnnouncement(addIntegrationToAnnouncementInput: AddIntegrationToAnnouncementInput): Announcement[] | Promise<Announcement[]>;
}

export interface IQuery {
    test(): Nullable<AnnouncementMain[]> | Promise<Nullable<AnnouncementMain[]>>;
}

type Nullable<T> = T | null;

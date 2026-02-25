import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { UserCreateObject } from './create-workspace.dto';

export class AddUserToWorkSpaceGroupDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}
export class AddUserToFolderDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  folderId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}

export class AddUserGroupToFolderDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  group_Id: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  folderId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}

export class AddUserToProjectDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  projectId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}

export class AddUserGroupToProjectDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  projectId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}

export enum ContainerType {
  WORKSPACE = 'WorkSpace',
  FOLDER = 'Folder',
  PROJECT = 'Project',
}

export class AddUserGroupToWorkSpaceDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;
}

export class AddUserToContainerGroupDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;
}
export class DeleteUserToContainerGroupDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;
}

export enum OperationalType {
  ROLES_GROUP = 'RolesGroup',
  OPERATIONAL_GROUP = 'OperationalGroup',
}
export class AddGroupToContainerDto {
  @ApiProperty()
  @IsArray()
  groupForResponse: any[];

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty({ enum: OperationalType, default: OperationalType.OPERATIONAL_GROUP })
  @IsEnum(OperationalType)
  operationalType: OperationalType;

// For Virtual nodes in WorkOrder service
  @ApiProperty()
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  requestType?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateGroupToContainerDto {

  @ApiProperty()
  @IsString()
  referenceId: string;


  @ApiProperty()
  @IsString()
  groupName: string;


  // For Virtual nodes in WorkOrder service
  @ApiProperty()
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  requestType?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  
}

export class AddUsersToFolderGroupDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  folderId: string;
}

export class AddUsersToProjectGroupDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  projectId: string;
}

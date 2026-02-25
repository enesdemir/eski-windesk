import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

/**
 * Create User Dto
 */
export class CreateGroupDto {
  /**
   * Group name
   */
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  name: string;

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
export class RolesDtoForUpdate {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  name: string;
}

export class UpdateGroupDto {
  /**
   * Group name
   */
  @ApiProperty()
  //@IsOptional()
  @IsString()
  @Length(1, 50)
  name: string;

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

  @ApiProperty({
    isArray: true,
    type: RolesDtoForUpdate,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RolesDtoForUpdate)
  roles: RolesDtoForUpdate[];
}

export enum ContainerType {
  WORKSPACE = 'WorkSpace',
  FOLDER = 'Folder',
  PROJECT = 'Project',
}

export enum ProcessType {
  ADD = 'Add',
  DELETE = 'Delete',
}
export enum AssigneeType {
  GROUP = 'Group',
  USER = 'User',
}

export enum OperationalType {
  ROLES_GROUP = 'RolesGroup',
  OPERATIONAL_GROUP = 'OperationalGroup',
}

export class GetContainerAssigneeRolesDto {
  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  assigneeId: string;

  @ApiProperty({ enum: AssigneeType, default: AssigneeType.GROUP })
  @IsEnum(AssigneeType)
  assigneeType: AssigneeType;
}
export class CreateGroup {
  /**
   * Group name
   */
  @ApiProperty()
  @IsString()
  @Length(1, 50)
  name: string;

  /**
   * Group path
   */
  @ApiPropertyOptional()
  @IsString()
  @Length(0, 50)
  path: string;

  // For Virtual nodes in WorkOrder service

  @ApiProperty()
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty()
  @IsString()
  //@IsOptional()
  requestType: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class CreateContainerGroupDto {
  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty({ enum: OperationalType, default: OperationalType.OPERATIONAL_GROUP })
  @IsEnum(OperationalType)
  operationalType: OperationalType;

  @ApiProperty({
    isArray: true,
    type: CreateGroup,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => CreateGroup)
  groups: CreateGroup[];

}

export class GroupGetObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class GroupGetDto {
  @ApiProperty({
    isArray: true,
    type: GroupGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => GroupGetObject)
  groupGetArray: GroupGetObject[];
}

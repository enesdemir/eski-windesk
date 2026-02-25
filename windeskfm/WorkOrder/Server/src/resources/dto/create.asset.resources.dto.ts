import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';

export enum ResourcesOwnerEnum {
  WORKSPACE = 'WorkSpace',
  FOLDER = 'Folder',
  PROJECT = 'Project',
}

export enum AssetTypeEnum {
  SYSTEM = 'System',
  TYPE = 'Type',
}

export class ResourcesObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class CreateAssetResourcesArray {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceOwnerId: string;

  @IsEnum(ResourcesOwnerEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: ResourcesOwnerEnum,
  })
  resourcesOwner: ResourcesOwnerEnum;

  @IsEnum(AssetTypeEnum)
  @ApiProperty({
    description: 'description of asset type',
    enum: AssetTypeEnum,
  })
  assetType: AssetTypeEnum;

  @ApiProperty({
    isArray: true,
    type: ResourcesObject,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ResourcesObject)
  resourcesObjectArr: ResourcesObject[];
}

export class GetAssetResourcesDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceOwnerId: string;

  @IsEnum(AssetTypeEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: AssetTypeEnum,
  })
  assetType: AssetTypeEnum;

  @IsEnum(ResourcesOwnerEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: ResourcesOwnerEnum,
  })
  resourcesOwner: ResourcesOwnerEnum;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

import { ResourcesOwnerEnum, AssetTypeEnum } from './create.asset.resources.dto';
import { StructureTypeEnum } from './create.structure.resources.dto';

export class SearchAssetResourcesDto {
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
    description: 'description of the status property',
    enum: AssetTypeEnum,
  })
  assetType: AssetTypeEnum;
}

export class SearchStructureResourcesDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceOwnerId: string;

  @IsEnum(ResourcesOwnerEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: ResourcesOwnerEnum,
  })
  resourcesOwner: ResourcesOwnerEnum;

  @IsEnum(StructureTypeEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: StructureTypeEnum,
  })
  structureType: StructureTypeEnum;
}

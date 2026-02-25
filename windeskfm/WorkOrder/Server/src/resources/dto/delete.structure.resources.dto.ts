import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { ResourcesOwnerEnum, AssetTypeEnum } from './create.asset.resources.dto';
import { StructureTypeEnum } from './create.structure.resources.dto';

export class DeleteStructureResourcesObject {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceLabel: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  realNodeId: string;
}

export class DeleteStructureResourcesDto {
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
    description: 'description of structure type',
    enum: StructureTypeEnum,
  })
  structureType: StructureTypeEnum;

  @ApiProperty({
    isArray: true,
    type: DeleteStructureResourcesObject,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => DeleteStructureResourcesObject)
  resourcesObjectArr: DeleteStructureResourcesObject[];
}

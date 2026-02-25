import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export enum SuperSetEnum {
  SPARE = 'Spare',
  RESOURCE = 'Resource',
  COMPONENT = 'Component',
}
export class WareHouseGetObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class WareHouseGetDto {
  @ApiProperty({
    isArray: true,
    type: WareHouseGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => WareHouseGetObject)
  wareHouseGetArray: WareHouseGetObject[];
}

export class WareHouseGetByLabelDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wareHouseId: string;

  @ApiProperty({ enum: SuperSetEnum })
  @IsEnum(SuperSetEnum)
  label: SuperSetEnum;
}

export class CheckMaterialExistenceDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wareHouseId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialLabels: string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialAmount: string;

  @ApiProperty()
  @IsOptional()
  firstControl?: boolean;
}

export class GetAMaterialCountInAllWareHouse {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialId: string;

  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @ApiProperty()
  materialLabels: string[];
}

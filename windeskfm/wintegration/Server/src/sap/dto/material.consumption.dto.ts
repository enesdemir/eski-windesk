import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export class GoodsmvtItemDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Material: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Batch: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  EntryQnt: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  EntryUom: string = "ADT";

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Costcenter: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Orderid: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Vendor: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Plant: string="1100";

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  StgeLoc: string;
}

export class GoodsmvtSerialNumberDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  MatdocItm: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Serialno: string;
}

export class MaterialConsumptionDto {
  @ApiProperty({
    isArray: true,
    type: GoodsmvtItemDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => GoodsmvtItemDto)
  GoodsmvtItem: GoodsmvtItemDto[];

  @ApiProperty({
    isArray: true,
    type: GoodsmvtSerialNumberDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => GoodsmvtSerialNumberDto)
  GoodsmvtSerialnumber: GoodsmvtSerialNumberDto[];
}

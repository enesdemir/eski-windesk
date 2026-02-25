import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional, Min, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export enum StatusEnum {
  Siparişe_Döndü = '02',
  Mal_Girişi_Yapıldı = '03',
  Iptal_Edildi = '04',
}

export class UpdateSapSatMaterialObj {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  et_number: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  tracking_no: string;

  @IsEnum(StatusEnum)
   @ApiProperty({
     description: 'description of the status property',
     enum: StatusEnum
   })
 // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)

  status: StatusEnum;
}

export class UpdateSapSatMaterialDto {
  @ApiProperty({
    isArray: true,
    type: UpdateSapSatMaterialObj,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UpdateSapSatMaterialObj)
  updateSatMaterialArr: UpdateSapSatMaterialObj[];
}



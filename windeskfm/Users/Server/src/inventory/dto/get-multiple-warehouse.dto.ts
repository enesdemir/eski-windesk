import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';


export class CheckMaterialExistenceDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wareHouseId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialId: string;

  // @ApiProperty()
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // taskId: string;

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

export class CheckMaterialExistenceForCertainFallOutDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wareHouseId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  taskId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialLabels: string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialAmount: string;
}
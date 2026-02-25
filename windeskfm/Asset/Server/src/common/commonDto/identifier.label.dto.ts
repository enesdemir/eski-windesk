import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
export class IdentifierLabelDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  identifier: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  label: string[];

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  identifier_target?: string = '';

  @ApiProperty()
  @IsOptional()
  label_target?: string[] = [];
}

export class VirtualRelationInfoDto{
  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  label: string[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  trId: string;


}

export class VirtualRelationInfoDtoAmount{
  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  label: string[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  trId: string;

  @ApiProperty()
  @IsNotEmpty()
  amount: number;

}

export class relationInfoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  label: string[];
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class CreateClassificationDto {

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  labelName: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  code: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 1, 50)
  @IsOptional()
  key?: string;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsOptional()
  labels?: string[];

  @ApiProperty()
  @IsOptional()
  parentId?: string;

  @ApiProperty()
  @IsOptional()
  realm?: string;

  @ApiProperty()
  @IsOptional()
  isRoot?: boolean;

  @ApiProperty()
  @IsOptional()
  sortID: number;

  @ApiProperty()
  @IsOptional()
  category?: string;

  @ApiProperty()
  @IsOptional()
  issueRequestType?: string[];

  @ApiProperty()
  @IsOptional()
  isHelpDeskRootCause?: string[];

  @ApiProperty()
  @IsOptional()
  @IsString({
    each: true
  })
  featureList?: string[];

  @ApiProperty()
  @IsOptional()
  proposalName?: string;

}

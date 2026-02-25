import { Optional } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Max, MaxLength, Min, MinLength } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export class CreateYYSAnnouncementPayloadDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wdId?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  title?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  startDate?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  endDate?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  announcementStatus?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  fileUrl?: string;
  
}

export class CreateYYSAnnouncementDto {

  @ApiProperty()
  @IsOptional()
  payload : CreateYYSAnnouncementPayloadDto;
  
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  processType?: string

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  transactionId?: string

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  type?: string

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  url?: string 


  // @ApiProperty()
  // @Optional()
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // // @Min(9)
  // // @Max(10)
  // fileUrl?: string;

  // @ApiProperty()
  // @Optional()
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // // @Min(9)
  // // @Max(10)
  // pictureUrl?: string;

  // @ApiProperty()
  // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // placeInformation: string;

  // @ApiProperty()
  // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // phoneNumber: string;

  // @ApiProperty()
  // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  // @MaxLength(64)
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // wdAnnouncementStatus: string;
}

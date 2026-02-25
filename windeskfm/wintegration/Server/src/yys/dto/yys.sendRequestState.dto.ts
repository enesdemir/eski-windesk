import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, MaxLength, MinLength } from 'class-validator';

import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';




export class YYSRequestStateDto {
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    Id: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    @MinLength(14)
    @MaxLength(15)
    RequestStatus: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    State: string;
    
    @ApiProperty()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    StatusDate?: string;

    @ApiProperty()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    Status_Desc?: string;
   
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    transactionId?: string;

  }

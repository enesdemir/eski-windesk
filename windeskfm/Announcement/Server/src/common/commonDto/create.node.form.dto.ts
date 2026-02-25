import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';




export class CreateNodeAndFormDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    label: string[];

    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    typeCode: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    name: string;

    @ApiProperty()
    @IsOptional()
    formCode?: string;


}

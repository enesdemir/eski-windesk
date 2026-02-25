import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { LabelDto } from './label.dto';
export class IdentifierLabelDto extends LabelDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier_target?: string;

    @ApiPropertyOptional()
    @IsOptional()
    label_target?: string[];

    @ApiPropertyOptional()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier_other?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    description?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier_target_target?: string;     //IFMS-800

}

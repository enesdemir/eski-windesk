import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, Length, ValidateNested } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { LabelDto } from './label.dto';
import { Type } from 'class-transformer';

export class IdDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id: string
}
export class IdentifierLabelDto extends LabelDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier: string;

    @ApiPropertyOptional()
    @IsOptional()
    @ApiProperty({
    isArray: true,
    type:IdDto
    })
    @Type(() => IdDto)
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    items?: IdDto[];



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
    identifier_target_target?: string;    
    
    @ApiPropertyOptional()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    identifier_target_target_target?: string;
    
    @ApiPropertyOptional()
    @IsOptional()
    boolean1?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    boolean2?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    date?: string;

    @ApiPropertyOptional()
    @IsOptional()
    processType?: string;

    @ApiPropertyOptional()
    @IsOptional()
    processSource?: string;

    @ApiPropertyOptional()
    @IsOptional()
    isApproveReject?: boolean;

}


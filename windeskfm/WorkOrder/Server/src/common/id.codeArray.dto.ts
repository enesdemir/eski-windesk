import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, Length, ValidateNested } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { Type } from 'class-transformer';

export class IdCodeArrayDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id: string;

    @ApiPropertyOptional()
    @ApiProperty({
    isArray: true,
    type:String
    })
    @Type(() => String)
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    codes?: String[];
}

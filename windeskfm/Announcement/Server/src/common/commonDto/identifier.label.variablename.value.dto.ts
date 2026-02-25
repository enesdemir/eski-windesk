import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, ValidateNested } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { IdentifierLabelDto } from './identifier.label.dto';
export class IdentifierLabelVariableNameValueDto extends IdentifierLabelDto{
  
    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    variableName: string;

    @ApiProperty()
    @IsNotEmpty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    value: any;
}

export class IdentifierLabelVariableNameValueDtoArray {
    @ApiProperty({
      isArray: true,
      type:IdentifierLabelVariableNameValueDto
    })
    @Type(() => IdentifierLabelVariableNameValueDto)
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    items: IdentifierLabelVariableNameValueDto[];
  }
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
const moment =require('moment');

import { IdentifierLabelDto } from './identifier.label.dto';
import { PaginationParams } from '../dto/pagination.query';
import { Type } from 'class-transformer';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';


/**
 * Create File Dto
 */
export class IdentifierLabelSearchDto extends IdentifierLabelDto {
  
  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  searchString: string;

} 
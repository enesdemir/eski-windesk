import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsOptional, ValidateNested } from 'class-validator';
const moment =require('moment');

import { IdentifierLabelDto } from './identifier.label.dto';
import { PaginationParams } from '../dto/pagination.query';
import { Type } from 'class-transformer';


/**
 * Create File Dto
 */
export class IdentifierLabelPaginationDto extends IdentifierLabelDto {
  
  @ApiProperty({type: PaginationParams})
  @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
  @Type(() => PaginationParams)
  paginationParams: PaginationParams;

} 
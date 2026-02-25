import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
const moment =require('moment');

import { IdentifierLabelDto } from './identifier.label.dto';
import { BufferedFile } from 'src/common/interface/file.model';


/**
 * Create File Dto
 */
export class CreateFileDto extends PartialType(IdentifierLabelDto) {
  
    @ApiProperty({ type: 'string', format: 'binary', required: true })
    file: BufferedFile

} 
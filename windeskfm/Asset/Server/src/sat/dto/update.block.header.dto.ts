import { PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import * as moment from 'moment';
import { CreateBlockHeadersDto } from './create.block.header.dto';

export class UpdateBlockHeadersDto extends PartialType(CreateBlockHeadersDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);
}

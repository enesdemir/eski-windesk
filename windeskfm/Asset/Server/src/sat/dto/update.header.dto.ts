import { PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import * as moment from 'moment';
import { CreateHeadersDto } from './create.header.dto';

export class UpdateHeadersDto extends PartialType(CreateHeadersDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);
}

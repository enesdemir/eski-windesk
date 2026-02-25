import { PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import * as moment from 'moment';
import { CreateReturnHeadersDto } from './create.return.header.dto';

export class UpdateReturnHeadersDto extends PartialType(CreateReturnHeadersDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);
}

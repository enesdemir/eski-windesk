import { PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

import * as moment from 'moment';
import { CreateConsumptionHeadersDto } from './create.consumption.header.dto';

export class UpdateConsumptionHeadersDto extends PartialType(CreateConsumptionHeadersDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);
}

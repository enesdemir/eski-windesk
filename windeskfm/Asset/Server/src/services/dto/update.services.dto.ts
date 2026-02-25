import { OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateServiceDto } from './create.services.dto';

export class UpdateServiceDto extends PartialType(CreateServiceDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);

  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

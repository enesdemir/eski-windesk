import { OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateTypesDto } from './create.types.dto';

export class UpdateTypesDto extends PartialType(CreateTypesDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);

  @IsOptional()
  trId: string = 'tr_' + generateUuid();

  @IsOptional()
  newImages: string;

  @IsOptional()
  newDocuments: string;
  
}

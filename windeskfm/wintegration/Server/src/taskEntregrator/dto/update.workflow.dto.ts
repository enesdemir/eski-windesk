import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateWorkFlowDto } from './create.workflow.dto';

export class UpdateWorkFlowDto  {
  @IsOptional()
  updatedAt = moment().toISOString(true);

  @ApiProperty()
  @IsOptional()
  name:string;

  @IsOptional()
  trId: string = 'tr_' + generateUuid();

  @ApiProperty()
  @IsOptional()
  templateId: string;
}

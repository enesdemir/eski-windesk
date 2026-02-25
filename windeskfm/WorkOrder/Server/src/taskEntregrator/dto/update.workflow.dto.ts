import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateSiemensTaskDto } from './create.workflow.dto';
import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';

export class UpdateWorkFlowDto  {
  @IsOptional()
  updatedAt: LocalDateTime = convertStringToLocalDateTime(moment.tz(moment(), 'UTC').toISOString(true).slice(0, 6));

  @ApiProperty()
  @IsOptional()
  name:string;

  @IsOptional()
  trId: string = 'tr_' + generateUuid();

  @ApiProperty()
  @IsOptional()
  templateId: string;
}
function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
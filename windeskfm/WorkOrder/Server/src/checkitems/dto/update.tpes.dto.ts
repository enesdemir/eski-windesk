import { OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateTypesDto } from './create.types.dto';
import neo4j from "neo4j-driver";


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

export class UpdateTypesDto extends PartialType(CreateTypesDto) {
  @IsOptional()
  updatedAt =  convertStringToLocalDateTime(getUTCCurrentDate());

  @IsOptional()
  trId: string = 'tr_' + generateUuid();

  @IsOptional()
  newImages: string;

  @IsOptional()
  newDocuments: string;
  
}
function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }
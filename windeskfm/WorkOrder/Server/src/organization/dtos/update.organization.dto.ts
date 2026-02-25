import { OmitType } from '@nestjs/swagger';
import * as moment from 'moment';
import { SetupNode, SetupNodeOgm } from '../entities/setupnode.entity';
import neo4j from "neo4j-driver";


export class UpdateOrganizationDto extends OmitType(SetupNodeOgm, ['canDelete', 'realm']) {
  updatedAt = convertStringToLocalDateTime(moment.tz(moment(),'UTC').toISOString(true).slice(0, -6));
}


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
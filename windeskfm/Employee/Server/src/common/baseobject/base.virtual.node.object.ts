import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';

function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
export abstract class BaseOfVirtualNode {
  key: string = generateUuid();
 createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  canDelete = true;
  isDeleted = false;
  ; 
}

export function generateUuid() {
  return uuidv4();
}

export abstract class BaseOfVirtualNodeOgm {
  key: string = generateUuid();
  canDelete = true;
  isDeleted = false;
  ; 
}

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }


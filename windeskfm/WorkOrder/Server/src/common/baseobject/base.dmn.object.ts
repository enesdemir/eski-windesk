import * as moment from 'moment';
import { LocalDateTime } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }

  function convertStringToLocalDateTime(localDateTime: string) {
    return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
  }
export class BaseDmnObject {
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;  isCanceled = false; 
  canDelete = true;
  canDisplay = true;
  createdAt: string = moment().toISOString(true);
  updatedAt: string = moment().toISOString(true);
  trId?: string = 'tr_' + generateUuid();
}
export class BaseDmnObjectOgm {
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;  isCanceled = false; 
  canDelete = true;
  canDisplay = true;
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  trId?: string = 'tr_' + generateUuid();
}
function generateUuid() {
  return uuidv4();
}



import * as moment from 'moment';
import { LocalDateTime } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";
export abstract class BaseGraphObject {
  key: string = generateUuid();
  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);
  description = '';
  isActive = true;
  isDeleted = false;
  canDelete = true;
  name: string;
  tag: string[] = [];
  formTypeId: string;
  canDisplay:boolean= true;
  createdBy: string = 'atamer.atalay@signumtte.com'; //kullanıcı session dan alınacak 
}

function generateUuid() {
  return uuidv4();
}
function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

export abstract class BaseGraphObjectLocalDateTime {
  key: string = generateUuid();
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  description = '';
  isActive = true;
  canDisplay: boolean = true;
  isDeleted = false;
  canDelete = true;
  name: string;
  tag: string[] = [];
}

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;
}  
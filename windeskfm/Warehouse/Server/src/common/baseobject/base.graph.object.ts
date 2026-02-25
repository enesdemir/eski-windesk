import * as moment from 'moment';
import "moment-timezone";
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

export abstract class BaseGraphObject {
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

export abstract class BaseVirtualGraphObject {
  key: string = generateUuid();
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  isActive = true;
  canDisplay: boolean = true;
  isDeleted = false;
  canDelete = true;

}

function generateUuid() {
  return uuidv4();
}

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }

import * as moment from 'moment';
import { LocalDateTime } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";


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
  isDeleted = false;  isCanceled = false; 
  canDelete = true;
  name: string;
  tag: string[] = [];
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

import { v4 as uuidv4 } from 'uuid';
import neo4j from 'neo4j-driver';
import * as moment from 'moment';
import 'moment-timezone';

function generateUuid() {
  return uuidv4();
}

function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

function getUTCCurrentDate() {
  let currentDate = moment.tz(moment(), 'UTC').toISOString(true).slice(0, -6);

  return currentDate;
}

export { generateUuid, convertStringToLocalDateTime, getUTCCurrentDate };

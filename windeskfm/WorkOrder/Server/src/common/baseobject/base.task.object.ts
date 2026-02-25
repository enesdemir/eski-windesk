import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";

export abstract class BaseTaskObject {
  owner = 'user1'; //keycloak dan alınacak <username>
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;  isCanceled = false; 
  canDelete = true;
  canDisplay = true;
  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);
  createdAtDate: string = moment().format('YYYY-MM-DD');
  updatedAtDate: string = moment().format('YYYY-MM-DD');
  trId?: string = 'tr_' + generateUuid();
}

export abstract class BaseTaskObjectOgm {
  owner = 'user1'; //keycloak dan alınacak <username>
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;  isCanceled = false; 
  canDelete = true;
  canDisplay = true;
  createdAt = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt = convertStringToLocalDateTime(getUTCCurrentDate());
  createdAtDate: string = moment().format('YYYY-MM-DD');
  updatedAtDate: string = moment().format('YYYY-MM-DD');
  trId?: string = 'tr_' + generateUuid();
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

  function convertStringToLocalDateTime(localDateTime: string) {
    return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
  }

  
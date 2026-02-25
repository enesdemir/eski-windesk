import * as moment from 'moment';
import { LocalDateTime } from 'src/graphql/gql-types';
import { v4 as uuidv4 } from 'uuid';
import neo4j from "neo4j-driver";


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}


export abstract class BaseWorkOrderObject {
    owner: string = 'user1'   //keycloak dan alınacak <username>
    key: string = generateUuid();
    createdBy: string;  // = '1918'; //sessiondaki contactda bulunan user alınacak?? 
    createdAt = moment().toISOString(true);
    updatedAt = moment().toISOString(true);
    isActive = true;
    isDeleted = false;  isCanceled = false; 
    canDelete = true;
    canDisplay:boolean= true;
    tag: string[] = [];
    description: string; 
    
  }

  export abstract class BaseWorkOrderObjectOgm {
    owner: string = 'user1'   //keycloak dan alınacak <username>
    key: string = generateUuid();
    createdBy: string;  // = '1918'; //sessiondaki contactda bulunan user alınacak?? 
    createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    isActive = true;
    isDeleted = false;  isCanceled = false; 
    canDelete = true;
    canDisplay:boolean= true;
    tag: string[] = [];
    description: string; 
    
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
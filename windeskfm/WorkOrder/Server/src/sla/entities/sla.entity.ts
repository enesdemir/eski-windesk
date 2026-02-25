import { BaseSlaObject } from "src/common/baseobject/base.sla.object";
import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';
import { LocalDateTime } from "src/graphql/gql-types";
import neo4j from "neo4j-driver";


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
export class Sla extends BaseSlaObject{

      createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
      updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
      key: string = generateUuid();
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
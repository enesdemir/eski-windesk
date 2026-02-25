import { BaseTaskObject } from "src/common/baseobject/base.task.object";
import { BaseTaskOgmObject } from "src/common/baseobject/base.taskogm.object";
import * as moment from 'moment';
import { LocalDateTime } from "src/graphql/gql-types";
import neo4j from "neo4j-driver";


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

export class TaskType extends BaseTaskOgmObject
 {
    createdAt: LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
    updatedAt: LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
    createdAtDate: string = moment().format('YYYY-MM-DD');
    updatedAtDate: string = moment().format('YYYY-MM-DD');

}

export class Classification extends BaseTaskOgmObject
 {
    createdAt: LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
    updatedAt: LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
    labels?: string[];
    realm?: string;
    isRoot?: boolean;
    code?: string;
    className: string = Classification.name;
    language?: string; 
}

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;
}
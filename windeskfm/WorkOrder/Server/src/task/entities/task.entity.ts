import { BaseTaskObject, BaseTaskObjectOgm } from "src/common/baseobject/base.task.object";
import { BaseOfVirtualNode, BaseOfVirtualNodeOgm } from "src/common/baseobject/base.virtual.node.object";
import * as moment from 'moment';
import { BaseTaskOgmObject } from "src/common/baseobject/base.taskogm.object";
import { LocalDateTime } from "src/graphql/gql-types";
import neo4j from "neo4j-driver";
import { v4 as uuidv4 } from 'uuid';

function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}


export class TaskOgm extends BaseTaskOgmObject{
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  createdAtDate: string = moment().format('YYYY-MM-DD');
  updatedAtDate: string = moment().format('YYYY-MM-DD');
  timeZone: string = "Turkey"
  canceledByRequester: boolean = false; 
  isIdentityCardTask: boolean = false;
}
export class BaseVirtualNodeEntityOgm extends BaseOfVirtualNodeOgm {
 createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
 updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
 name: string;
 referenceId: string;
 referenceLabel: string[];
 url: string;
 urlType: string;
 type: String;
}

export class Task extends BaseTaskObject{
    
}


export class DocumentEntity extends BaseTaskObject {
    url: string;
    name: string;
  }

  export class DocumentEntityOGM extends BaseTaskObjectOgm {
    url: string;
    name: string;
  } 
   
  export class BaseVirtualNodeEntity extends BaseOfVirtualNode {
   
  }
 
  export  class BaseCommonObject {
    


    isDeleted = false; 
    isCanceled = false; 
    canDelete = true;
    key: string = generateUuid();
    createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
   
}
export  class BaseObject {
    
  isDeleted = false; 
  isCanceled = false;
  isActive = false; 
  canDelete = true;
  canDisplay = true;
  key: string = generateUuid();
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  trId: string = generateUuid();
}

function getUTCCurrentDate() {
    let currentDate = moment
          .tz(moment(), "UTC")
          .toISOString(true)
          .slice(0, -6)
    
    return currentDate;

    }

    export function generateUuid() {
      return uuidv4();
    }
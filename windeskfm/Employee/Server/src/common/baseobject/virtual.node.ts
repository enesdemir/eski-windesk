import * as moment from 'moment';
import { BaseOfVirtualNode, BaseOfVirtualNodeOgm } from 'src/common/baseobject/base.virtual.node.object';


import neo4j from "neo4j-driver";
//import { LocalDateTime } from 'src/graphql/gql-types';


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}


export class VirtualNode extends BaseOfVirtualNode {
  referenceId: string;
  referenceLabel: string[];
  url: string;
}


export class UserVirtual extends BaseOfVirtualNode {
  url: string;
  urlType: string='GET';

}

export class UserGroupVirtual extends BaseOfVirtualNode {
  url: string;
  urlType: string='GET'

}

export class OtherSystemVirtualNode extends BaseOfVirtualNode {
  referenceId: string;
  referenceLabel: string[];
  url: string;
  urlType: string='POST'
}

export class UserGroupVirtualOgm extends BaseOfVirtualNodeOgm {
  url: string;
  urlType: string='GET'
  // createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  // updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
}
export class UserVirtualOgm extends BaseOfVirtualNodeOgm {
  url: string;
  urlType: string='GET'
  // createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  // updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
}

function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }

  export class BaseVirtualNodeEntityOgm extends BaseOfVirtualNodeOgm {
    // createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    // updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    name: string;
    referenceId: string;
    referenceLabel: string[];
    url: string;
    urlType: string;
    type: String;
   }

   export class OtherSystemVirtualNodeOgm extends BaseOfVirtualNodeOgm {
    // createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    // updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
    name: string;
    referenceId: string;
    referenceLabel: string[];
    url: string;
    urlType: string;
    type: String;
   }
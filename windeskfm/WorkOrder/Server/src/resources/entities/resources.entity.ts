//import moment from "moment";
import * as moment from 'moment';
import { BaseGraphObject } from "src/common/baseobject/base.graph.object";
import { BaseOfVirtualNodeOgm } from "src/common/baseobject/base.virtual.node.object";
import { LocalDateTime } from "src/graphql/gql-types";
import neo4j from "neo4j-driver";


function convertStringToLocalDateTime(localDateTime: string) {
  console.log(localDateTime)
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

export class Resources extends BaseGraphObject {
  className: string = Resources.name;
}


export class BaseVirtualNodeEntityOgm extends BaseOfVirtualNodeOgm {
  createdAt:LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt:LocalDateTime =  convertStringToLocalDateTime(getUTCCurrentDate());
  name: string;
  referenceId: string;
  referenceLabel: string[];
  url: string;
  urlType: string;
  type: String;
 }


 function getUTCCurrentDate() {


  let currentDate = moment
        .tz(moment(), "UTC")
        .toISOString(true)
        .slice(0, -6)
  
  return currentDate;

  }
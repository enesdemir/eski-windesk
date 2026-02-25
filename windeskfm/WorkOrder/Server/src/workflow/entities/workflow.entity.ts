import * as moment from 'moment';
import { BaseGraphObject } from "src/common/baseobject/base.graph.object";
import { BaseOfVirtualNodeOgm } from 'src/common/baseobject/base.virtual.node.object';
import neo4j from "neo4j-driver";
import { LocalDateTime } from 'src/graphql/gql-types';

export class WorkFlow extends BaseGraphObject {
  className: string = WorkFlow.name
  default: boolean = false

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
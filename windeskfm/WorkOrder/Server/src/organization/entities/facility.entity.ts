import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from "src/common/baseobject/base.workorder.object";


export class Facility extends BaseWorkOrderObject
 {
  name: string;
  realm: string;
  canDelete = false;
}


export class FacilityOgm extends BaseWorkOrderObjectOgm
 {
  name: string;
  realm: string;
  canDelete = false;
}

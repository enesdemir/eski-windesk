import { BaseFacilityObject } from 'src/common/baseobject/base.facility.object ';

export class User {
  enabled = true;
  groups: [];
  emailVerified = '';
}

export class UserForNeo4j extends BaseFacilityObject {
  isSystemUser = false;
}
export class InventoryForUser extends BaseFacilityObject {}

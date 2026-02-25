import { BaseUserObject } from "src/common/baseobject/base.user.object";



export class User extends BaseUserObject
 {
  name: string;
  realm: string;
  canDelete = false;
}

export class DefaultProperties extends BaseUserObject {
  name: string;
  canDelete = false;
}

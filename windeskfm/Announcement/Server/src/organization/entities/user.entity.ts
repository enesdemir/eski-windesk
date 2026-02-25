import { BaseObject } from "src/common/baseobject/base.task.object";

export class AnnouncementEntity extends BaseObject
 {
  name: string;
  realm: string;
  canDelete = false;
}

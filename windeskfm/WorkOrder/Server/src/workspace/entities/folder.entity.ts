import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from 'src/common/baseobject/base.workorder.object';

export class Folder extends BaseWorkOrderObjectOgm {
  name: string;
  isPublic: boolean= false;
}

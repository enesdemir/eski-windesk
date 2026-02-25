import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from 'src/common/baseobject/base.workorder.object';

export class Project extends BaseWorkOrderObjectOgm {
  name: string;
  isPublic: boolean= false;
}

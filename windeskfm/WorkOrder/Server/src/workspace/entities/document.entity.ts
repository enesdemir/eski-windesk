import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from 'src/common/baseobject/base.workorder.object';

export class Document extends BaseWorkOrderObjectOgm {
  name: string;
  url: string;
}

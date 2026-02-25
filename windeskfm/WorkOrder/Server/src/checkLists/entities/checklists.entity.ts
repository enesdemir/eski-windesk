import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';

export class CheckItemEntity extends BaseGraphObject {
  className: string = CheckItemEntity.name;
  checkItemOrder: string[];
}

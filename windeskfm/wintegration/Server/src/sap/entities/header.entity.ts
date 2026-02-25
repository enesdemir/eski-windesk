import { BaseGraphObject, BaseGraphObjectSap, BaseVirtualObject } from 'src/common/baseobject/base.graph.object';
import * as moment from 'moment';
export class SapHeader extends BaseGraphObject {
  className: string = SapHeader.name;
  documentNo = '';
  pid: '';
  requesting = 'user1';

  orderDate = moment().toISOString(true);
}


export class SapMahal extends BaseGraphObjectSap {

}
export class VirtualEntity extends BaseVirtualObject {

  referenceId: string;
  referenceLabel: string;
  url: string;
  urlType: string;

  transactionId?: string;
  transactionType?: string;

}
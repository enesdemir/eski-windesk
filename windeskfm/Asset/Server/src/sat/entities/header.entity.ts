import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import * as moment from 'moment';
export class SatHeader extends BaseGraphObject {
  className: string = SatHeader.name;
  documentNo = '';
  pid: '';
  requesting = 'user1';
  etNumber: '-';

  orderDate = moment().toISOString(true);
}

import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import * as moment from 'moment';
export class ReturnHeader extends BaseGraphObject {
  className: string = ReturnHeader.name;
  documentNo = '';
  // etNumber= '-';

  orderDate = moment().toISOString(true);
}

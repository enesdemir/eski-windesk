import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import * as moment from 'moment';
export class ConsumptionHeader extends BaseGraphObject {
  className: string = ConsumptionHeader.name;
  documentNo = '';
  // etNumber= '-';

  orderDate = moment().toISOString(true);
}

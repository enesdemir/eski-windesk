import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import * as moment from 'moment';
export class BlockHeader extends BaseGraphObject {
  className: string = BlockHeader.name;
  documentNo = '';
  etNumber= '-';

  orderDate = moment().toISOString(true);
}

import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';
import { WareHouseEnum } from 'src/common/const/warehouse.enum';

export class WareHouse extends BaseGraphObject {
  className: string = WareHouse.name; //required

  type: WareHouseEnum;

  wareHouseCode: string;

  height?: number;

  width?: number;

  length?: number;
}

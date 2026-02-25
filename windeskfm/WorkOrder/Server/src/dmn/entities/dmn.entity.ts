import { BaseDmnObject, BaseDmnObjectOgm } from 'src/common/baseobject/base.dmn.object';
//import { BaseWorkOrderObject } from "src/common/baseobject/base.workorder.object";

export class DecisionModelNotation extends BaseDmnObject {
  dmnId: string;
  name: string;
  dmnValue: string;
}
export class DecisionModelNotationOgm extends BaseDmnObjectOgm {
  dmnId: string;
  name: string;
  dmnValue: string;
}


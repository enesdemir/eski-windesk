import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';

export class FacilityOperation extends BaseGraphObject {

  className : string = FacilityOperation.name;  //required
  name: string;
  operation_type: string; // divide
  isDone: boolean; // done, not started
  // isSentToDesigo: boolean; // true, false
  // changedComponents: ChangedComponent[];
}

// yer değiştirmiş componentlerin keyleri için class
// class ChangedComponent {
//   key: string;
//   newSpaceCode: string;
// }
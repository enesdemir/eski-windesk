import { BaseOfVirtualNode } from 'src/common/baseobject/base.virtual.node.object';

export class VirtualNode extends BaseOfVirtualNode {
  referenceKey: string;
  url: string;
}
export class VirtualNode1 extends BaseOfVirtualNode {
  referenceId: string;
  referenceLabel: string[];
  url: string;
}
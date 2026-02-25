import { BaseOfVirtualNode } from 'src/common/baseobject/base.virtual.node.object';

export class VirtualNode extends BaseOfVirtualNode {
  referenceKey: string;
  url: string;
}

export class OtherSystemVirtualNodeOgm extends BaseOfVirtualNode {
  // createdAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  // updatedAt:LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  name: string;
  referenceId: string;
  referenceLabel: string[];
  url: string;
  urlType: string;
  type: String;
 }
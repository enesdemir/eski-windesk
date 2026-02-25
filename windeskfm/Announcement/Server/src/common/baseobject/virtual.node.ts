import { BaseOfVirtualNode } from 'src/common/baseobject/base.virtual.node.object';

export class VirtualNode extends BaseOfVirtualNode {
  referenceId: string;
  referenceLabel: string[];
  url: string;
}


export class UserVirtual extends BaseOfVirtualNode {
  url: string;
  urlType: string='GET';

}

export class UserGroupVirtual extends BaseOfVirtualNode {
  url: string;
  urlType: string='GET'

}

export class OtherSystemVirtualNode extends BaseOfVirtualNode {
  referenceId: string;
  referenceLabel: string[];
  url: string;
  urlType: string='POST'
}

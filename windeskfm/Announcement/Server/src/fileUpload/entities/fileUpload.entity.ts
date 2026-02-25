import { BaseGraphObject } from 'src/common/baseobject/base.graph.object';

export class DocumentEntity extends BaseGraphObject {
  url: string;
  name: string;
  content_type?: string;
}


import { BaseGraphObject } from './base.graph.object';

export class FileObjectNode extends BaseGraphObject {
  constructor(className:string){
    super()
    this.className = className;
  }
  className:string;
}

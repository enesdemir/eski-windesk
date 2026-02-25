import { BaseGraphObjectSap } from 'src/common/baseobject/base.graph.object';

export class Desigo extends BaseGraphObjectSap {
  className: string = Desigo.name;
  endpoint: string;
  payload: any;
  trId: string;
  referenceId: string;
}
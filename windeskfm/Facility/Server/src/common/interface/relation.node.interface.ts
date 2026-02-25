import { IdentifierLabelDto } from "../commonDto/identifier.label.dto";

export interface VirtualNodeInterface<T> {
  create(key: string, data: T | any): any;
  delete(key: string, referenceKey: string): any;
  findOneNodeByKey(key: string, header): any;
  findAssetsInStructure(identifierLabelDto: IdentifierLabelDto, header):any;
}

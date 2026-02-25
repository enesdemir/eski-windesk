import { IdentifierLabelCodeDto } from "../commonDto/identifier.label.code.dto";
import { IdentifierLabelDto } from "../commonDto/identifier.label.dto";

export interface WinformdataNodeInterface<T> {
  create(data: T | any, header): any;
  update(data: T | any, header): any;
  findOneNodeById(idLabel: IdentifierLabelDto, header): any;
  delete(idLabel: IdentifierLabelCodeDto, header): any;
}

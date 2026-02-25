import { HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from './const/i18n.enum';

export function WrongIdProvided() {
  throw new HttpException({ key: I18NEnums.WRONG_ID_PROVİDED, args: {} }, HttpStatus.BAD_REQUEST);
}

export function WrongClassification(args) {
  throw new HttpException({ key: I18NEnums.WRONG_ID_PROVİDED, args }, HttpStatus.BAD_REQUEST);
}

export function InvalidRequest() {
  throw new HttpException({ key: I18NEnums.INVALID_REQUEST, args: {} }, HttpStatus.BAD_REQUEST);
}

export function NodeNotFound(args = {}) {
  throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args }, HttpStatus.BAD_REQUEST);
}

export function SatNotFound(args = {}) {
  throw new HttpException({ key: I18NEnums.SAT_NOT_FOUND, ...args }, HttpStatus.BAD_REQUEST);
}

export function TypeNotFound(args = {}) {
  throw new HttpException({ key: I18NEnums.TYPE_NOT_FOUND, ...args }, HttpStatus.BAD_REQUEST);
}

export function WareHouseNotFound(args = {}) {
  throw new HttpException({ key: I18NEnums.WAREHOUSE_NOT_FOUND, ...args }, HttpStatus.BAD_REQUEST);
}

import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomWareHouseError } from './custom.warehouse.enum';
import { I18NEnums } from './i18n.enum';

export function WAREHOUSE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WAREHOUSE_NOT_FOUND,
      code: CustomWareHouseError.WAREHOUSE_NOT_FOUND,
    },
    HttpStatus.BAD_REQUEST,
  );
}
export function wareHouse_already_exists_error() {
  throw new HttpException(
    { key: I18NEnums.WAREHOUSE_ALREADY_EXISTS, code: CustomWareHouseError.WAREHOUSE_ALREADY_EXISTS },
    HttpStatus.BAD_REQUEST,
  );
}

export function wareHouse_already_exists_error_object() {
  return {
    message: 'error',
    code: CustomWareHouseError.WAREHOUSE_ALREADY_EXISTS,
  };
}

export function wareHouse_not_found() {
  throw new HttpException(
    { key: I18NEnums.WAREHOUSE_NOT_FOUND, code: CustomWareHouseError.WAREHOUSE_NOT_FOUND },
    HttpStatus.NOT_FOUND,
  );
}

export function wareHouse_not_found_object() {
  return {
    message: 'error',
    code: CustomWareHouseError.WAREHOUSE_NOT_FOUND,
  };
}

export function WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR() {
  throw new HttpException(
    {
      key: I18NEnums.WAREHOUSE_INSUFFICIENT_MATERIAL,
      code: CustomWareHouseError.WAREHOUSE_INSUFFICIENT_MATERIAL,
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function wareHouse_has_no_material() {
  throw new HttpException(
    { key: I18NEnums.WAREHOUSE_HAS_NO_MATERIAL, code: CustomWareHouseError.WAREHOUSE_HAS_NO_MATERIAL },
    HttpStatus.BAD_REQUEST,
  );
}

export function wareHouse_has_no_material_object() {
  return {
    message: 'error',
    code: CustomWareHouseError.WAREHOUSE_HAS_NO_MATERIAL,
  };
}

export function end_hour_is_not_valid_format() {
  throw new HttpException(
    { key: I18NEnums.END_HOUR_IS_NOT_VALID_FORMAT, code: CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT },
    HttpStatus.BAD_REQUEST,
  );
}

export function end_hour_is_not_valid_format_object() {
  return {
    message: 'error',
    code: CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT,
  };
}

export function start_hour_is_not_valid_format() {
  throw new HttpException(
    { key: I18NEnums.START_HOUR_IS_NOT_VALID_FORMAT, code: CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT },
    HttpStatus.BAD_REQUEST,
  );
}

export function start_hour_is_not_valid_format_object() {
  return {
    message: 'error',
    code: CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT,
  };
}

export function main_node_not_found(name) {
  throw new HttpException(
    { key: I18NEnums.MAIN_NODE_NOT_FOUND, code: CustomWareHouseError.MAIN_NODE_NOT_FOUND, args: { name } },
    HttpStatus.NOT_FOUND,
  );
}

export function main_node_not_found_object(name) {
  return {
    message: 'error',
    code: CustomWareHouseError.MAIN_NODE_NOT_FOUND,
    name,
  };
}

export function location_does_not_exist() {
  return {
    message: 'error',
    code: CustomWareHouseError.LOCATION_DOES_NOT_EXIST,
  };
}

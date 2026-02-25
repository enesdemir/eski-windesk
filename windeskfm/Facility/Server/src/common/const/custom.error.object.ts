import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomTreeError } from './custom.error.enum';
import { CustomWareHouseError } from './custom.warehouse.enum';
import { I18NEnums } from './i18n.enum';

export function has_children_error(params) {
  return {
    message: 'This node has children, you can not delete it..',
    code: CustomTreeError.HAS_CHILDREN,
    params: params,
  };
}

export function HAS_CHILDREN_ERROR() {
  throw new HttpException(
    {
      key: I18NEnums.HAS_CHILDREN_ERROR,
      code: CustomTreeError.HAS_CHILDREN,
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOT_FOUND,
      code: CustomTreeError.NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function CANT_DELETE_NODE() {
  throw new HttpException(
    {
      key: I18NEnums.CAN_NOT_DELETE,
      code: CustomTreeError.CAN_NOT_DELETE,
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function wrong_parent_error(params) {
  return {
    message: 'This node cannot be added below the specified node',
    code: CustomTreeError.WRONG_PARENT,
    params: params,
  };
}

export function node_not_found(params) {
  return {
    message: 'Node not found',
    code: CustomTreeError.NODE_NOT_FOUND,
    params: params,
  };
}

export function null_value(params) {
  return {
    message: 'Value can not be null',
    code: CustomTreeError.NULL_VALUE,
    params: params,
  };
}

export function not_unique(params) {
  return {
    message: 'Uniqueness error',
    code: CustomTreeError.NOT_UNIQUE,
    params: params,
  };
}

export function has_not_reference_key() {
  return {
    message: 'not have reference key',
    code: CustomTreeError.HAS_NOT_REFERENCE_KEY,
  };
}
export function other_microservice_errors(params) {
  return {
    message: 'This node has children, you can not delete it..',
    code: CustomTreeError.HAS_CHILDREN,
    params: params,
  };
}

export function warehouse_insufficient_material_error_obj(params) {
  return {
    message: 'warehouse_insufficient_material_error_obj',
    code: CustomWareHouseError.WAREHOUSE_INSUFFICIENT_MATERIAL,
    params: params,
  };
}

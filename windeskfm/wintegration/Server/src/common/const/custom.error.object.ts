import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomAssetError, CustomTreeError } from './custom.error.enum';
import { I18NEnums } from './i18n.enum';

export function has_children_error(params) {
  return {
    message: 'This node has children, you can not delete it..',
    code: CustomTreeError.HAS_CHILDREN,
    params: params,
  };
}

export function wrong_parent_error(params) {
  return {
    message: 'This node cannot be added below the specified node',
    code: CustomTreeError.WRONG_PARENT,
    params: params,
  };
}

export function type_not_exist(params) {
  return {
    message: 'This type not exist in system',
    code: CustomAssetError.TYPE_NOT_EXIST,
    params: params,
  };
}


export function sat_not_exist(params) {
  return {
    message: 'This sat(et_number) not exist',
    code: CustomAssetError.SAT_NOT_EXIST,
    params: params,
  };
}


export function warehouse_not_exist(params) {
  return {
    message: 'This warehouse not exist',
    code: CustomAssetError.WAREHOUSE_NOT_EXIST,
    params: params,
  };
}

export function multiple_process_error(params) {
  return {
    message: 'cannot create or delete at the same time.please sure of your data has same return value',
    code: CustomAssetError.MULTIPLE_PROCESS_ERROR,
    params: params,
  };
}

export function invalid_request(params) {
  return {
    message: 'Bu alan üzerinde artık işlem yapılamaz',
    code: CustomAssetError.INVALID_REQUEST,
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

export function node_not_foundV2(params) {
  return {
    message: 'Node not found',
    code: CustomAssetError.NODE_NOT_FOUNDV2,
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
export function null_valuev2(params) {
  return {
    message: 'Value can not be null',
    code: CustomAssetError.NULL_VALUE,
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
export function other_microservice_errors(message) {
  return {
    message,
    code: CustomAssetError.OTHER_MICROSERVICE_ERROR,
  };
}
export function invalid_classification(name:string) {
  return {
    message: 'some of classification or entered is wrong',
    code: CustomAssetError.INVALID_CLASSIFICATION,
    args:{name}
  };
}

export function cannot_return_items() {
  return {
    message: 'cannot return item because there is not enough stock in warehouse',
    code: CustomAssetError.CANNOT_NOT_RETURN_MATERİAL,
  };
}

export function exception_array_handled() {
  return {
    message: 'spare nodes which has serial number that count is cannot be greater than 1',
    code: CustomAssetError.SPARE_SERIAL_NUMBER_COUNT_GREATER_THAN_1_EXCEPTION,
  };
}

export function component_already_exists_inside_system_object(name: string) {
  return {
    code: CustomAssetError.COMPONENT_ALREADY_EXISTS_INSIDE_SYSTEM,
    name: name,
  };
}

export function type_already_exists_inside_system_object(name: string) {
  return {
    code: CustomAssetError.TYPE_ALREADY_EXISTS_INSIDE_SYSTEM,
    name: name,
  };
}

export function component_already_exists_inside_system(name) {
  throw new HttpException(
    {
      key: I18NEnums.COMPONENT_ALREADY_EXISTS_INSIDE_SYSTEM,
      code: CustomAssetError.COMPONENT_ALREADY_EXISTS_INSIDE_SYSTEM,
      args: { name },
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function type_already_exists_inside_system(name) {
  throw new HttpException(
    {
      key: I18NEnums.TYPE_ALREADY_EXISTS_INSIDE_SYSTEM,
      code: CustomAssetError.TYPE_ALREADY_EXISTS_INSIDE_SYSTEM,
      args: { name },
    },
    HttpStatus.BAD_REQUEST,
  );
}

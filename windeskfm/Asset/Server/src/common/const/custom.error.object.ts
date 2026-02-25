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

export function cannot_process_external_node(params) {
  return {
    message: 'external_node_cannot_delete',
    code: CustomAssetError.CANNOT_PROCESS_EXTERNAL_NODE,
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
export function invalid_classification() {
  return {
    message: 'some of classification or entered is wrong',
    code: CustomAssetError.INVALID_CLASSIFICATION,
  };
}

export function invalid_measurement_unit_classification() {
  return {
    message: 'measurement unit classification must be entered',
    code: CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION,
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

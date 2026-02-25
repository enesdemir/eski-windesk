import { CustomTreeError, CustomWorkOrderError } from './custom.error.enum';

export function has_children_error(params) {
  return {
    message: 'This node has children, you can not delete it..',
    code: CustomTreeError.HAS_CHILDREN,
    params: params,
  };
}

export function parent_already_added_error(params) {
  return {
    message: 'This node parent already added to workspace',
    code: CustomWorkOrderError.PARENT_ALREADY_ADDED,
    params: params,
  };
}

export function cannot_add_same_node_error(params) {
  return {
    message: 'This node parent already added to workspace',
    code: CustomWorkOrderError.CANNOT_ADD_SAME_NODE,
    params: params,
  };
}

export function cannot_due_to_limit_error(params) {
  return {
    message: 'cannot_due_to_limit_error',
    code: CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT,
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

export function node_not_found(params) {
  return {
    message: 'Node not found',
    code: CustomTreeError.NODE_NOT_FOUND,
    params: params,
  };
}

export function workspace_not_found(params) {
  return {
    message: 'Node not found',
    code: CustomTreeError.WORKSPACE_NOT_FOUND,
    params: params,
  };
}

export function workspace_not_found_or_has_no_relation_with_workflow(params) {
  return {
    message: 'Node not found or has no relation with workflow',
    code: CustomTreeError.WORKSPACE_NOT_FOUND_OR_HAS_NO_RELATION_WITH_WORKFLOW,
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
export function other_microservice_errors(message) {
  return {
    message,
    code: CustomWorkOrderError.OTHER_MICROSERVICE_ERROR,
  };
}
export function invalid_classification() {
  return {
    message: 'some of classification ur entered is wrong',
    code: CustomWorkOrderError.INVALID_CLASSIFICATION,
  };
}

export function node_not_foundV2(params) {
  return {
    message: 'Node not found',
    code: CustomWorkOrderError.NODE_NOT_FOUNDV2,
    params: params,
  };
}

export function cannot_delete_due_to_used_on_child_nodes_error(params) {
  return {
    message: 'cannot_delete_due_to_used_on_child_nodes_error',
    code: CustomWorkOrderError.CANNOT_DELETE_DUE_TO_USED_IN_CHILD_NODES,
    params: params,
  };
}
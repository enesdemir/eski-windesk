export interface TaskMobileInterface<T> {
  getTasksByRequestType(header, neo4jQuery, workSpaceId, requestTypeId): any;
  getEffortsByTaskId(header, taskId): any;
  getSparesByTaskId(header, taskId): any;
  getMaterialRequestByTaskId(header, taskId): any;
  getMaterialDeliveredByTaskId(header, taskId): any;
  getDocumentsByTaskId(header, taskId): any;
}

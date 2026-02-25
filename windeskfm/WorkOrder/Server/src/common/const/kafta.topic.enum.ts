/**
 * Kafka Topic Enum
 */
export enum WorkOrderTopics {
  WORKORDER_EXCEPTIONS = 'WORKORDER_EXCEPTIONS',
  WORKORDER_LOGGER = 'WORKORDER_LOGGER',
  WORKORDER_OPERATION = 'WORKORDER_OPERATION',
  AUTO_CREATE_TASK_STATU = 'AUTO_CREATE_TASK_STATU',
  socket_event = 'socket-event',
}

export enum WintegrationTopics {
  INTEGRATION_LOG_TOPIC = 'integrationLogListener',
  SIEMENS_TASK_STATE_CHANGE_TOPIC = 'workOrderStatusChange',
  COMPONENT_SUPPRESSION = 'componentSuppression',
  INTEGRATION_LOG_TOPIC_N8N = 'integrationLogListenerN8n',
  INTEGRATION_LOG_TOPIC_SIEMENS = 'integrationLogSiemensListener'
}

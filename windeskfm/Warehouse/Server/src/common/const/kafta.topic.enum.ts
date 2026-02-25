/**
 * Kafka Topic Enum
 */
export enum EmployeeTopics {
  EMPLOYEE_EXCEPTIONS = 'EMPLOYEE_EXCEPTIONS',
  EMPLOYEE_LOGGER = 'EMPLOYEE_LOGGER',
  EMPLOYEE_OPERATION = 'EMPLOYEE_OPERATION',
}

export enum WintegrationTopics {
  INTEGRATION_LOG_TOPIC = 'integrationLogListener',
  SIEMENS_TASK_STATE_CHANGE_TOPIC = 'employeeStatusChange',
  COMPONENT_SUPPRESSION = 'componentSuppression',
}

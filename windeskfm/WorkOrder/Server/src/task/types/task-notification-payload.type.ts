/**
 * Payload type for task notification payload.
 *
 * @typedef {Object} TaskNotificationPayload
 * @property {string} task_code - Task code
 * @property {string} task_state - Current workflow state
 * @property {string} task_description - Full description of the task
 * @property {string} task_category - Issue Request Level1
 * @property {string} task_category_protocol - Category Protocol Info of the related SLA
 * @property {string} response_period - RSPP SLA Duration (e.g., "1 hour" / "1 saat")
 * @property {string} correction_period - FXPP SLA Duration (e.g., "30 minutes" / "30 dakika")
 * @property {string} root_cause - Selected root cause name
 * @property {string} root_cause_description - Description bound to the selected root cause
 * @property {string} completed_date - Task completion timestamp (e.g., "12.05.2025 10:15:00")
 * @property {string} completed_by - User name and surname of the person who completed the task
 * @property {string} requested_by - Request owner name and surname
 * @property {string} requested_date - Request creation timestamp (e.g., "12.05.2025 10:15:00")
 * @property {string} appointment_date - If scheduled, its appointment date (e.g., "12.05.2025 10:15:00")
 * @property {string} performance_parameter - Performance parameter of the task
 */
export type TaskNotificationPayload = {
    task_code: string;
    task_state: string;
    task_description: string;
    task_category: string;
    task_category_protocol: string;
    correction_period: string;
    root_cause: string;
    root_cause_description: string;
    requested_by: string
    requested_date: string
    response_period: string | null;
    completed_date: string | null;
    completed_by: string | null;
    appointment_date: string | null;
    performance_parameter: string | null;
};
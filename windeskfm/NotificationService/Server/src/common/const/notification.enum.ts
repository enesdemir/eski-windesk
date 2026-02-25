export enum NotificationTopic {
  TASK_CREATED = 'task_created',
  TASK_UPDATED = 'task_updated',
  TASK_STATE_CHANGED = 'task_state_changed',
  TASK_ASSIGNED_TO_GROUP = 'task_assigned_to_group',
  TASK_ASSIGNED_TO_USER = 'task_assigned_to_user',
  TASK_NOTE_ADDED = 'task_note_added',
  TASK_REJECTED = 'task_rejected',
  CALL_CREATED = 'call_created',
  CALL_ASSIGNED = 'call_assigned',
  CALL_STATUS_UPDATED = 'call_status_updated',
  USER_SESSION_DELETED = 'user_session_deleted',

  TASK_IN_APPROVE = 'task_in_approve',
  TASK_CLOSED = 'task_closed',

  WAREHOUSE = 'warehouse',
}

export enum NotificationChannel {
  MOBILE = '0',
  EMAIL = '1',
  SMS = '2',
  WEB = '3',
}

export enum NotificationUserType {
  REQESTED_BY = '0',
  ASSIGNED_USER = '1',
  ASSIGNED_GROUP = '2',
  ASSIGNED_APPROVE_GROUP = '3',
}

import { BaseTaskObject } from 'src/common/baseobject/base.task.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { VACATION_OPTIONS } from '../constants/scheduler.status.enum';
enum SchedulerHandlerKeysEnum {
  CREATE_MAINTENANCE_PREVIEW,
  CREATE_SUPPORT_PREVIEW,
}
export class SchedulerEntity extends BaseTaskObject {
  name: string;
  uid: string;
  startDate: string;
  endDate: string;
  recurrenceType: string;
  targetLabels?: Neo4jLabelEnum[];
  hasAccelerator: boolean;
  acceleratorValue: number;
  acceleratorUnit: string;
  targetId?: number;
  schedulerHandlerKey: any;
  isCompleted?: boolean = false;
  speedChangeType?: string;
  timeString?: string;
  weekendOption: VACATION_OPTIONS = VACATION_OPTIONS.IGNORE;
  holidayOption: VACATION_OPTIONS = VACATION_OPTIONS.IGNORE;
}

export class MaintenanceSchedulingEntity extends SchedulerEntity {
  planStartDate: string;
  planEndDate: string;
}
export class SupportSchedulingEntity extends SchedulerEntity {
  planStartDate: string;
  planEndDate: string;
}
export class DailySchedulerEntity extends SchedulerEntity {
  dailyOccurrenceTime: string;
}

export class WeeklySchedulerEntity extends SchedulerEntity {
  weeklyOccurrenceOccurrenceDays: string[];
}

export class MonthlySchedulerEntity extends SchedulerEntity {
  monthlyOccurrenceMonths: number[];
  monthlyOccurrenceExactValue: number;
  monthlyOccurrenceWeekDays: string;
  monthlyOccurrenceWeekDayPosition: string;
}

export class OneTimeSchedulerEntity extends SchedulerEntity {
  oneTimeOccurrenceDateTime: string;
}

export class MaintenancePreviewOccurrenceEntity {
  previewOccurrenceValue: number;
  previewOccurrenceUnit: string;
  previewOccurrenceMail: boolean;
  previewOccurrenceIm: boolean;
}

export class SupportPreviewOccurrenceEntity {
  previewOccurrenceValue: number;
  previewOccurrenceUnit: string;
  previewOccurrenceMail: boolean;
  previewOccurrenceIm: boolean;
}

export class MaintenanceReminderEntity {
  maintenanceReminderValue: number;
  maintenanceReminderUnit: string;
}

export class SupportReminderEntity {
  supportReminderValue: number;
  supportReminderUnit: string;
}

export class MaintenanceDelayNoticeEntity {
  maintenanceDelayNoticeValue: number;
  maintenanceDelayNoticeUnit: string;
}

export class SupportDelayNoticeEntity {
  supportDelayNoticeValue: number;
  supportDelayNoticeUnit: string;
}
export class MaintenanceNotificationEntity {
  maintenanceNotificationMail: boolean;
  maintenanceNotificationIm: boolean;
}

export class SupportNotificationEntity {
  supportNotificationMail: boolean;
  supportNotificationIm: boolean;
}

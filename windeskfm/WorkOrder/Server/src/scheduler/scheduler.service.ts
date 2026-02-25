import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { WorkSpaceService } from 'src/workspace/workSpace.service';

import { SchedulerRepository } from './repositories/scheduler.repository';

import {
  DailySchedulerEntity,
  MonthlySchedulerEntity,
  WeeklySchedulerEntity,
  MaintenancePreviewOccurrenceEntity,
  OneTimeSchedulerEntity,
  MaintenanceNotificationEntity,
  MaintenanceDelayNoticeEntity,
  MaintenanceReminderEntity,
  SupportNotificationEntity,
  SupportDelayNoticeEntity,
  SupportReminderEntity,
  SupportPreviewOccurrenceEntity,
} from './entities/scheduler.entity';
import { CreateSchedulerInput, RecurrenceType } from 'src/graphql/gql-types';
import { MAINTENANCE_MAIN_NODE_NOT_FOUND, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import * as moment from 'moment-timezone';
import { MaintenanceService } from 'src/maintenance/maintenance.service';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Cron } from '@nestjs/schedule';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { InjectQueue } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { Queue } from 'bull';
import { SupportService } from 'src/support/support.service';
import { SUPPORT_MAIN_NODE_NOT_FOUND } from 'src/common/const/custom.support.error';
import { DateTime } from 'luxon';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';
import schedulerStatusEnum, { SCHEDULER_HANDLERS, VACATION_OPTIONS } from './constants/scheduler.status.enum';
import {
  chunks,
  removeWeekendsFromDateRange,
  removeHolidaysFromDateRange,
  getNextWorkingDay,
} from './utils/scheduler.helpers';
import { ConfigService } from '@nestjs/config';
import { RedisService } from 'src/redis/service/redis.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SchedulerService {
  constructor(
    @Inject(RepositoryEnums.SCHEDULER)
    private readonly schedulerRepository: SchedulerRepository,

    @InjectQueue(Queues.MAINTENANCE)
    private readonly maintenanceQueue: Queue,

    private readonly neo4jService: Neo4jService,

    private readonly workSpaceService: WorkSpaceService,

    private readonly configService: ConfigService,

    // private readonly baseRepository: BaseRepository,

    private readonly kafkaService: NestKafkaService,

    @Inject(forwardRef(() => MaintenanceService))
    private readonly maintenanceService: MaintenanceService,

    @InjectQueue(Queues.SUPPORT)
    private readonly supportQueue: Queue,

    @Inject(forwardRef(() => SupportService))
    private readonly supportService: SupportService,

    private readonly redisService: RedisService,

    @InjectQueue('scheduler-jobs')
    private readonly schedulerJobsQueue: Queue,
  ) {}

  // Distributed lock helper methods
  private async acquireLock(lockKey: string, ttlSeconds: number = 30): Promise<boolean> {
    try {
      const lockValue = uuidv4();
      // Redis SET NX EX komutu ile atomic lock acquisition
      const lockAcquired = await this.redisService.setWithExpiryNX(lockKey, lockValue, ttlSeconds);
      return lockAcquired;
    } catch (error) {
      console.log(`Failed to acquire lock for ${lockKey}:`, error);
      return false;
    }
  }

  private async releaseLock(lockKey: string): Promise<void> {
    try {
      await this.redisService.delete(lockKey);
    } catch (error) {
      console.log(`Failed to release lock for ${lockKey}:`, error);
    }
  }

  //  for testing purposes
  @Cron('0 * * * * *')
  async handleSchedulerCronTasks() {
    const lockKey = 'scheduler:handle-scheduler-cron-tasks:lock';
    
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.acquireLock(lockKey, 30);
      if (!lockAcquired) {
        console.log('Scheduler cron tasks lock not acquired, skipping...');
        return;
      }

      // Maintenance sub schedule tasks job'ını queue'ya ekle
      await this.schedulerJobsQueue.add('handle-scheduler-cron-tasks', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `handle-scheduler-cron-tasks-${uuidv4()}`,
      });

      console.log('Scheduler jobs scheduled successfully');
    } catch (e) {
      await this.kafkaService.producerSendMessage(WorkOrderTopics.WORKORDER_EXCEPTIONS, JSON.stringify(e));
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }



  /**
   * creates scheduler specifically for maintenance
   * @param createSchedulerInput
   * @param headers
   */
  async createMaintenanceScheduler(createSchedulerInput: CreateSchedulerInput, headers) {
    try {
      //check for maintenance root node
      const maintenanceRootNode = await this.schedulerRepository.checkForRootNode(MAINTENANCE_MAIN_NODE_NOT_FOUND, {
        rootNodeLabels: createSchedulerInput.maintenancePlan.labels,
        rootNodeId: createSchedulerInput.maintenancePlan.id,
        rootFilters: { isDeleted: false, isCanceled: false },
      });

      const trId = maintenanceRootNode.properties.trId;
      const { realm } = headers;
      const {
        schedulerEntity,
        maintenancePreviewEntity,
        maintenanceNotificationsOccurrenceEntity,
        maintenanceDelayNoticeEntity,
        maintenanceReminderEntity,
      } = await this.fillMaintenanceScheduleEntity(createSchedulerInput);

      const schedulerNode = await this.schedulerRepository.createSchedulerNode({
        realm,
        entity: {
          ...schedulerEntity,
          ...(!!createSchedulerInput?.previewOccurrence && { ...maintenancePreviewEntity }),
          ...(!!createSchedulerInput?.delayNotice && { ...maintenanceDelayNoticeEntity }),
          ...(!!createSchedulerInput?.notificationTypes && { ...maintenanceNotificationsOccurrenceEntity }),
          ...(!!createSchedulerInput?.reminder && { ...maintenanceReminderEntity }),
          hasAccelerator: false,
          trId,
        },
      });
      // connect to maintenance plan node
      const executionDates = await this.getExecutionDates({
        properties: {
          ...schedulerEntity,
          ...maintenancePreviewEntity,
          ...maintenanceNotificationsOccurrenceEntity,
          ...maintenanceDelayNoticeEntity,
          ...maintenanceReminderEntity,
          hasAccelerator: false,
        },
      });

      await this.schedulerRepository.addRelation({
        sourceNode: {
          sourceId: createSchedulerInput.maintenancePlan.id,
          sourceLabels: createSchedulerInput.maintenancePlan.labels,
        },
        targetNode: {
          targetId: schedulerNode.identity.low,
          targetLabels: schedulerNode.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });

      const workSpace = await this.workSpaceService.findOneById(`${createSchedulerInput.workspace.id}`, {});
      const timeZone = workSpace?.properties?.timezone ? workSpace?.properties?.timezone : 'Turkey';

      for (const chunk of chunks(executionDates, 50)) {
        await this.maintenanceQueue.add(SCHEDULER_HANDLERS.CREATE_MAINTENANCE_SUBSCHEDULE, {
          scheduler: {
            id: schedulerNode.identity.low,
            ...schedulerNode.properties,
          },
          planId: maintenanceRootNode.identity.low,
          executionDates: chunk,
          timeZone,
        });
      }
      return {
        id: schedulerNode.identity.low,
        labels: schedulerNode.labels,
        properties: schedulerNode.properties,
      };
    } catch (e) {
      throw e;
    }
  }

  async createSupportScheduler(createSchedulerInput: CreateSchedulerInput, headers) {
    try {
      //check for support root node
      const supportRootNode = await this.schedulerRepository.checkForRootNode(SUPPORT_MAIN_NODE_NOT_FOUND, {
        rootNodeLabels: createSchedulerInput.supportPlan.labels,
        rootNodeId: createSchedulerInput.supportPlan.id,
        rootFilters: { isDeleted: false, isCanceled: false },
      });
      const trId = supportRootNode.properties.trId;
      const { realm } = headers;
      const {
        schedulerEntity,
        supportPreviewEntity,
        supportNotificationsOccurrenceEntity,
        supportDelayNoticeEntity,
        supportReminderEntity,
      } = await this.fillSupportScheduleEntity(createSchedulerInput);

      //create the scheduler node
      const schedulerNode = await this.schedulerRepository.createSchedulerNode({
        realm,
        entity: {
          ...schedulerEntity,
          ...(!!createSchedulerInput?.previewOccurrence && { ...supportPreviewEntity }),
          ...(!!createSchedulerInput?.delayNotice && { ...supportDelayNoticeEntity }),
          ...(!!createSchedulerInput?.notificationTypes && { ...supportNotificationsOccurrenceEntity }),
          ...(!!createSchedulerInput?.reminder && { ...supportReminderEntity }),
          hasAccelerator: false,
          trId,
        },
      });
      await this.schedulerRepository.addRelation({
        sourceNode: {
          sourceId: createSchedulerInput.supportPlan.id,
          sourceLabels: createSchedulerInput.supportPlan.labels,
        },
        targetNode: {
          targetId: schedulerNode.identity.low,
          targetLabels: schedulerNode.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });
      // connect to maintenance plan node
      const executionDates = await this.getExecutionDates({
        properties: {
          ...schedulerEntity,
          ...(!!createSchedulerInput?.previewOccurrence && { ...supportPreviewEntity }),
          ...(!!createSchedulerInput?.delayNotice && { ...supportDelayNoticeEntity }),
          ...(!!createSchedulerInput?.notificationTypes && { ...supportNotificationsOccurrenceEntity }),
          ...(!!createSchedulerInput?.reminder && { ...supportReminderEntity }),
          hasAccelerator: false,
        },
      });
      const workSpace = await this.workSpaceService.findOneById(`${createSchedulerInput.workspace.id}`, {});
      const timeZone = workSpace?.properties?.timezone ? workSpace?.properties?.timezone : 'Turkey';

      for (const chunk of chunks(executionDates, 50)) {
        await this.supportQueue.add(SCHEDULER_HANDLERS.CREATE_SUPPORT_SUBSCHEDULE, {
          scheduler: {
            id: schedulerNode.identity.low,
            ...schedulerNode.properties,
          },
          planId: supportRootNode.identity.low,
          executionDates: chunk,
          timeZone,
        });
      }

      return {
        id: schedulerNode.identity.low,
        labels: schedulerNode.labels,
        properties: schedulerNode.properties,
      };
    } catch (e) {
      throw e;
    }
  }

  async getExecutionDates(scheduler) {
    let executionDates;
    if (scheduler.properties.recurrenceType === RecurrenceType.MONTHLY) {
      executionDates = await this.schedulerRepository.getMonthlyScheduledDates(scheduler);
    }
    if (scheduler.properties.recurrenceType === RecurrenceType.WEEKLY) {
      executionDates = await this.schedulerRepository.getWeeklyScheduledDates(scheduler);
    }

    if (scheduler.properties.recurrenceType === RecurrenceType.DAILY) {
      executionDates = await this.schedulerRepository.getDailyScheduledDates(scheduler);
    }
    if (scheduler.properties.recurrenceType === RecurrenceType.ONE_TIME) {
      executionDates = scheduler.properties.oneTimeOccurrenceDateTime;
    }
    return this.applyVacationOptionsToDates(scheduler, executionDates);
  }

  applyVacationOptionsToDates(scheduler, dates: Date[]) {
    const { weekendOption, holidayOption } = scheduler.properties;
    let processedDates = dates;
    // DO_NOT_OCCUR
    if (weekendOption === VACATION_OPTIONS.DO_NOT_OCCUR) {
      processedDates = removeWeekendsFromDateRange(processedDates);
    }
    if (holidayOption === VACATION_OPTIONS.DO_NOT_OCCUR) {
      processedDates = removeHolidaysFromDateRange(processedDates);
    }
    // NEXT_BUSINESS_DAY
    // next business day means both holiday and weekend
    if (weekendOption === VACATION_OPTIONS.NEXT_BUSINESS_DAY || holidayOption === VACATION_OPTIONS.NEXT_BUSINESS_DAY) {
      processedDates = processedDates.map((date) => getNextWorkingDay(date));

      ///REMOVED  DUE TO WRONG BUSINESS LOGIC - THIS MAKES THE NEXT BUSINESS DAY OPTION JUST LIKE DON'T OPEN

      // // remove duplicates
      // processedDates = processedDates.reduce((uniqueDates, currentDate) => {
      //   if (!uniqueDates.some((date) => date.getTime() === currentDate.getTime())) {
      //     uniqueDates.push(currentDate);
      //   }
      //   return uniqueDates;
      // }, []);
    }

    return processedDates;
  }

  async createMaintenanceSubSchedulers({
    scheduler,
    planId,
    executionDates,
    timeZone,
  }: {
    scheduler: any;
    planId: number;
    executionDates: any;
    timeZone?: string;
  }) {
    return await Promise.all(
      executionDates.map(async (date: string) => {
        const parsedDate = moment
          .tz(date, 'UTC') // set offset to UTC
          .tz(timeZone, true) // WS timezone
          .tz(this.neo4jService.timezone, false) // Server timezone
          .toISOString(true)
          .slice(0, -6); // remove offset to save as localDateTime
        const now = new Date();
        const nowISO = now.toISOString();
        const nineMinsLater = new Date(now.getTime() + 9 * 60 * 1000);
        const nineMinsLaterISO = nineMinsLater.toISOString();
        return await this.createMaintenanceSubSchedule({
          parentScheduler: scheduler,
          realm: await this.configService.get('KEYCLOAK_REALM'),
          name: scheduler.name,
          targetId: planId,
          schedulerHandlerKey: SCHEDULER_HANDLERS.CREATE_MAINTENANCE_TASK,
          oneTimeOccurrence: parsedDate,
          startDate: nowISO,
          targetLabels: [Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN],
          endDate: nineMinsLaterISO,
        });
      }),
    );
  }

  async createSupportSubSchedulers({
    scheduler,
    planId,
    executionDates,
    timeZone,
  }: {
    scheduler: any;
    planId: number;
    executionDates: any;
    timeZone?: string;
  }) {
    return await Promise.all(
      executionDates.map(async (date: string) => {
        const parsedDate = moment
          .tz(date, 'UTC') // set offset to UTC
          .tz(timeZone, true) // WS timezone
          .tz(this.neo4jService.timezone, false) // Server timezone
          .toISOString(true)
          .slice(0, -6); // remove offset to save as localDateTime

        const now = new Date();
        const nowISO = now.toISOString();
        const nineMinsLater = new Date(now.getTime() + 9 * 60 * 1000);
        const nineMinsLaterISO = nineMinsLater.toISOString();
        return await this.createSupportSubSchedule({
          parentScheduler: scheduler,
          realm: await this.configService.get('KEYCLOAK_REALM'),
          name: scheduler.name,
          targetId: planId,
          schedulerHandlerKey: SCHEDULER_HANDLERS.CREATE_SUPPORT_TASK,
          oneTimeOccurrence: parsedDate,
          startDate: nowISO,
          targetLabels: [Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN],
          endDate: nineMinsLaterISO,
        });
      }),
    );
  }

  async evaluateSchedulerOccurrenceDates(createSchedulerInput) {
    //to fix time zone issue
    // later.date.localTime();
    const {
      schedulerEntity,
      maintenancePreviewEntity,
      maintenanceNotificationsOccurrenceEntity,
      maintenanceDelayNoticeEntity,
      maintenanceReminderEntity,
    } = await this.fillMaintenanceScheduleEntity(createSchedulerInput);
    const scheduler = {
      properties: {
        ...schedulerEntity,
        ...maintenancePreviewEntity,
        ...maintenanceNotificationsOccurrenceEntity,
        ...maintenanceDelayNoticeEntity,
        ...maintenanceReminderEntity,
        hasAccelerator: false,
      },
    };
    let executionDates;
    if (scheduler.properties.recurrenceType === RecurrenceType.MONTHLY) {
      executionDates = await this.schedulerRepository.getMonthlyScheduledDates(scheduler);
    }
    if (scheduler.properties.recurrenceType === RecurrenceType.WEEKLY) {
      executionDates = await this.schedulerRepository.getWeeklyScheduledDates(scheduler);
    }

    if (scheduler.properties.recurrenceType === RecurrenceType.DAILY) {
      executionDates = await this.schedulerRepository.getDailyScheduledDates(scheduler);
    }
    if (scheduler.properties.recurrenceType === RecurrenceType.ONE_TIME) {
      executionDates = scheduler.properties.oneTimeOccurrenceDateTime;
    }
    executionDates = this.applyVacationOptionsToDates(scheduler, executionDates);

    const wsNode = await this.workSpaceService.findOneById(`${createSchedulerInput.workspace.id}`, {});
    const TZ = wsNode?.properties?.timezone ? wsNode?.properties?.timezone : 'Turkey';
    console.log({ TZ });
    return executionDates.map((date) => {
      return DateTime.fromISO(new Date(date).toISOString().slice(0, -1), { zone: TZ }).toString();
    });
  }

  async addCheckListToScheduler({ scheduleUID, checklist }) {
    try {
      const schedulerNode = await this.schedulerRepository.checkForRootNode(NODE_NOTE_FOUND, {
        rootNodeLabels: [Neo4jLabelEnum.SCHEDULE],
        rootFilters: { uid: scheduleUID, isDeleted: false, isCanceled: false },
      });

      await this.schedulerRepository.addRelation({
        sourceNode: {
          sourceId: schedulerNode.identity.low,
          sourceLabels: schedulerNode.labels,
        },
        targetNode: {
          targetId: checklist.id,
          targetLabels: checklist.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * creates one time sub scheduler to plan a single execution
   * @param createSchedulerInput
   * @param headers
   */
  async createMaintenanceSubSchedule({
    realm,
    targetId,
    schedulerHandlerKey,
    oneTimeOccurrence,
    startDate,
    targetLabels,
    endDate,
    name,
    parentScheduler,
  }) {
    try {
      await this.schedulerRepository.createSubSchedule({
        realm,
        targetId,
        schedulerHandlerKey,
        oneTimeOccurrence,
        startDate,
        targetLabels,
        endDate,
        name,
        parentScheduler,
        connectPayload: {
          plan: [
            {
              overwrite: false,
              edge: {
                isDeleted: false,
                isCanceled: false,
                isDone: false,
                dateTime: oneTimeOccurrence,
              },
              where: {
                node: {
                  id: targetId,
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async createSupportSubSchedule({
    realm,
    name,
    targetId,
    schedulerHandlerKey,
    oneTimeOccurrence,
    startDate,
    targetLabels,
    endDate,
    parentScheduler,
  }) {
    try {
      await this.schedulerRepository.createSubSchedule({
        realm,
        targetId,
        schedulerHandlerKey,
        oneTimeOccurrence,
        startDate,
        targetLabels,
        endDate,
        name,
        parentScheduler,
        connectPayload: {
          supportPlan: [
            {
              overwrite: false,
              edge: {
                isDeleted: false,
                isCanceled: false,
                isDone: false,
                dateTime: oneTimeOccurrence,
              },
              where: {
                node: {
                  id: targetId,
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async cancelAnScheduler(schedulerEdgeId) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          id: schedulerEdgeId,
        },
        update: {
          Status: [
            {
              update: { edge: { isDeleted: true, isCanceled: false } },
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: { node: { name: schedulerStatusEnum.CANCELLED } },
                },
              ],
            },
          ],
          plan: [{ update: { edge: { isDone: true } } }],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async cancelAnSchedulerForSupport(schedulerEdgeId) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          id: schedulerEdgeId,
        },
        update: {
          Status: [
            {
              update: { edge: { isDeleted: true, isCanceled: false } },
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: { node: { name: schedulerStatusEnum.CANCELLED } },
                },
              ],
            },
          ],
          supportPlan: [
            {
              update: {
                edge: {
                  isDone: true,
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async cancelSubSchedulers(schedulerIds: number[]) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          OR: schedulerIds.map((id) => ({ id })),
        },
        update: {
          Status: [
            {
              update: { edge: { isDeleted: true, isCanceled: false } },
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: { node: { name: schedulerStatusEnum.CANCELLED } },
                },
              ],
            },
          ],
          plan: [{ update: { edge: { status: 'Canceled', isDone: true } } }],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async cancelSubSchedulersForSupport(schedulerEdgeId: number[]) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          OR: schedulerEdgeId.map((id) => ({ id })),
        },
        update: {
          Status: [
            {
              update: { edge: { isDeleted: true, isCanceled: false } },
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: { node: { name: schedulerStatusEnum.CANCELLED } },
                },
              ],
            },
          ],
          supportPlan: [{ update: { edge: { status: 'Canceled', isDone: true } } }],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async updateTaskSubSchedulerDate({ schedulerId, dateTime, timezone }) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          id: schedulerId,
        },
        update: {
          oneTimeOccurrenceDateTime: moment
            .tz(dateTime, 'UTC') // set offset to UTC
            .tz(timezone, true) // WS timezone
            .tz(this.neo4jService.timezone, false) // Server timezone
            .toISOString(true)
            .slice(0, -6), // remove offset to save as localDateTime
          plan: [
            {
              update: {
                edge: {
                  dateTime: moment
                    .tz(dateTime, 'UTC') // set offset to UTC
                    .tz(timezone, true) // WS timezone
                    .tz(this.neo4jService.timezone, false) // Server timezone
                    .toISOString(true)
                    .slice(0, -6), // remove offset to save as localDateTime
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async updateTaskSubSchedulerDateForSupport({ schedulerId, dateTime, timezone }) {
    try {
      return await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          id: schedulerId,
        },
        update: {
          oneTimeOccurrenceDateTime: moment
            .tz(dateTime, 'UTC') // set offset to UTC
            .tz(timezone, true) // WS timezone
            .tz(this.neo4jService.timezone, false) // Server timezone
            .toISOString(true)
            .slice(0, -6), // remove offset to save as localDateTime
          supportPlan: [
            {
              update: {
                edge: {
                  dateTime: moment
                    .tz(dateTime, 'UTC') // set offset to UTC
                    .tz(timezone, true) // WS timezone
                    .tz(this.neo4jService.timezone, false) // Server timezone
                    .toISOString(true)
                    .slice(0, -6), // remove offset to save as localDateTime
                },
              },
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }
  async deleteByTrId(trId) {
    try {
      await this.schedulerRepository.SubSchedulerModel.update({
        where: {
          trId,
        },
        update: {
          isDeleted: true,
          isCanceled: false,
        },
      });
      return await this.schedulerRepository.SchedulerModel.update({
        where: {
          trId,
        },
        update: {
          isDeleted: true,
          isCanceled: false,
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async fillMaintenanceScheduleEntity(createSchedulerInput) {
    try {
      let schedulerEntity;
      switch (createSchedulerInput.recurrenceType) {
        case 'MONTHLY':
          schedulerEntity = new MonthlySchedulerEntity();

          if (createSchedulerInput?.monthlyOccurrence?.occurrenceMonth) {
            schedulerEntity.monthlyOccurrenceMonths = createSchedulerInput?.monthlyOccurrence?.occurrenceMonth;
            if (createSchedulerInput?.monthlyOccurrence?.exact?.value) {
              schedulerEntity.monthlyOccurrenceExactValue = createSchedulerInput?.monthlyOccurrence?.exact?.value;
            }
          }
          if (createSchedulerInput?.monthlyOccurrence?.weekday?.weekDay) {
            schedulerEntity.monthlyOccurrenceWeekDay = createSchedulerInput?.monthlyOccurrence?.weekday?.weekDay;
            if (createSchedulerInput?.monthlyOccurrence?.weekday?.position) {
              schedulerEntity.monthlyOccurrenceWeekDayPosition =
                createSchedulerInput?.monthlyOccurrence?.weekday?.position;
            }
          }
          schedulerEntity.timeString = createSchedulerInput?.monthlyOccurrence?.timeString;
          break;
        case 'WEEKLY':
          schedulerEntity = new WeeklySchedulerEntity();
          schedulerEntity.timeString = createSchedulerInput.weeklyOccurrence.timeString;
          schedulerEntity.weeklyOccurrenceOccurrenceDays = createSchedulerInput.weeklyOccurrence.occurrenceDays;
          break;
        case 'DAILY':
          schedulerEntity = new DailySchedulerEntity();
          schedulerEntity.dailyOccurrenceTime = createSchedulerInput.dailyOccurrence.time;
          break;
        case 'ONE_TIME':
          schedulerEntity = new OneTimeSchedulerEntity();
          schedulerEntity.oneTimeOccurrenceDateTime = createSchedulerInput.oneTimeOccurrence.dateTime;
      }
      //fill the common fields
      schedulerEntity.name = createSchedulerInput.name;
      schedulerEntity.startDate = moment(createSchedulerInput.startDate).format('YYYY-MM-DDTHH:mm');
      schedulerEntity.endDate = moment(createSchedulerInput.endDate)
        .set({ hour: 23, minute: 59 })
        .format('YYYY-MM-DDTHH:mm');
      schedulerEntity.recurrenceType = createSchedulerInput.recurrenceType;
      schedulerEntity.uid = createSchedulerInput.uid;
      schedulerEntity.speedChangeType = 'ACCELERATED';
      //handler
      schedulerEntity.targetLabels = createSchedulerInput?.maintenancePlan?.labels;
      schedulerEntity.targetId = createSchedulerInput?.maintenancePlan?.id;

      schedulerEntity.schedulerHandlerKey = SCHEDULER_HANDLERS.CREATE_MAINTENANCE_PREVIEW;
      schedulerEntity.hasAccelerator = true; // specifically for maintenance
      schedulerEntity.acceleratorValue = createSchedulerInput.previewOccurrence.value; // specifically for maintenance
      schedulerEntity.acceleratorUnit = createSchedulerInput.previewOccurrence.unit; // specifically for maintenance
      schedulerEntity.planStartDate = createSchedulerInput.startDate;
      schedulerEntity.planEndDate = createSchedulerInput.endDate;
      // vacation options, ignore by default
      schedulerEntity.weekendOption = createSchedulerInput.weekendOption;
      schedulerEntity.holidayOption = createSchedulerInput.holidayOption;

      //fill the preview entity
      const maintenancePreviewEntity = new MaintenancePreviewOccurrenceEntity();
      maintenancePreviewEntity.previewOccurrenceValue = (await this.neo4jService.int(
        +createSchedulerInput.previewOccurrence.value,
      )) as unknown as number;
      maintenancePreviewEntity.previewOccurrenceUnit = createSchedulerInput.previewOccurrence.unit;

      //fill the notification entities
      const maintenanceNotificationsOccurrenceEntity = new MaintenanceNotificationEntity();

      maintenanceNotificationsOccurrenceEntity.maintenanceNotificationMail =
        createSchedulerInput.notificationTypes?.im ?? false;
      maintenanceNotificationsOccurrenceEntity.maintenanceNotificationIm =
        createSchedulerInput.notificationTypes?.mail ?? false;
      const maintenanceDelayNoticeEntity = new MaintenanceDelayNoticeEntity();

      if (createSchedulerInput?.delayNotice) {
        maintenanceDelayNoticeEntity.maintenanceDelayNoticeValue = createSchedulerInput.delayNotice.value;
        maintenanceDelayNoticeEntity.maintenanceDelayNoticeUnit = createSchedulerInput.delayNotice.unit;
      }
      const maintenanceReminderEntity = new MaintenanceReminderEntity();

      if (createSchedulerInput?.reminder) {
        maintenanceReminderEntity.maintenanceReminderValue = createSchedulerInput.reminder.value;
        maintenanceReminderEntity.maintenanceReminderUnit = createSchedulerInput.reminder.unit;
      }

      return {
        schedulerEntity,
        maintenancePreviewEntity,
        maintenanceNotificationsOccurrenceEntity,
        maintenanceDelayNoticeEntity,
        maintenanceReminderEntity,
      };
    } catch (e) {
      throw e;
    }
  }

  async fillSupportScheduleEntity(createSchedulerInput) {
    try {
      let schedulerEntity;
      switch (createSchedulerInput.recurrenceType) {
        case 'MONTHLY':
          schedulerEntity = new MonthlySchedulerEntity();

          if (createSchedulerInput?.monthlyOccurrence?.occurrenceMonth) {
            schedulerEntity.monthlyOccurrenceMonths = createSchedulerInput?.monthlyOccurrence?.occurrenceMonth;
            if (createSchedulerInput?.monthlyOccurrence?.exact?.value) {
              schedulerEntity.monthlyOccurrenceExactValue = createSchedulerInput?.monthlyOccurrence?.exact?.value;
            }
          }
          if (createSchedulerInput?.monthlyOccurrence?.weekday?.weekDay) {
            schedulerEntity.monthlyOccurrenceWeekDay = createSchedulerInput?.monthlyOccurrence?.weekday?.weekDay;
            if (createSchedulerInput?.monthlyOccurrence?.weekday?.position) {
              schedulerEntity.monthlyOccurrenceWeekDayPosition =
                createSchedulerInput?.monthlyOccurrence?.weekday?.position;
            }
          }
          schedulerEntity.timeString = createSchedulerInput?.monthlyOccurrence?.timeString;
          break;
        case 'WEEKLY':
          schedulerEntity = new WeeklySchedulerEntity();
          schedulerEntity.timeString = createSchedulerInput.weeklyOccurrence.timeString;
          schedulerEntity.weeklyOccurrenceOccurrenceDays = createSchedulerInput.weeklyOccurrence.occurrenceDays;
          break;
        case 'DAILY':
          schedulerEntity = new DailySchedulerEntity();
          schedulerEntity.dailyOccurrenceTime = createSchedulerInput.dailyOccurrence.time;
          break;
        case 'ONE_TIME':
          schedulerEntity = new OneTimeSchedulerEntity();
          schedulerEntity.oneTimeOccurrenceDateTime = createSchedulerInput.oneTimeOccurrence.dateTime;
      }
      //fill the common fields
      schedulerEntity.name = createSchedulerInput.name;
      schedulerEntity.startDate = moment(createSchedulerInput.startDate).format('YYYY-MM-DDTHH:mm');
      schedulerEntity.endDate = moment(createSchedulerInput.endDate).format('YYYY-MM-DDTHH:mm');
      schedulerEntity.recurrenceType = createSchedulerInput.recurrenceType;
      schedulerEntity.uid = createSchedulerInput.uid;
      schedulerEntity.speedChangeType = 'ACCELERATED';
      //handler
      if (createSchedulerInput?.maintenancePlan?.labels?.includes(Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN)) {
        schedulerEntity.targetLabels = createSchedulerInput?.maintenancePlan?.labels;
        schedulerEntity.targetId = createSchedulerInput?.maintenancePlan?.id;
      } else {
        schedulerEntity.targetLabels = createSchedulerInput?.supportPlan?.labels;
        schedulerEntity.targetId = createSchedulerInput?.supportPlan?.id;
      }
      schedulerEntity.schedulerHandlerKey = SCHEDULER_HANDLERS.CREATE_SUPPORT_PREVIEW;
      schedulerEntity.hasAccelerator = true; // specifically for maintenance
      schedulerEntity.acceleratorValue = createSchedulerInput.previewOccurrence.value; // specifically for maintenance
      schedulerEntity.acceleratorUnit = createSchedulerInput.previewOccurrence.unit; // specifically for maintenance
      schedulerEntity.planStartDate = createSchedulerInput.startDate;
      schedulerEntity.planEndDate = createSchedulerInput.endDate;
      // vacation options, ignore by default
      schedulerEntity.weekendOption = createSchedulerInput.weekendOption;
      schedulerEntity.holidayOption = createSchedulerInput.holidayOption;

      //fill the preview entity
      const supportPreviewEntity = new SupportPreviewOccurrenceEntity();
      supportPreviewEntity.previewOccurrenceValue = (await this.neo4jService.int(
        +createSchedulerInput.previewOccurrence.value,
      )) as unknown as number;
      supportPreviewEntity.previewOccurrenceUnit = createSchedulerInput.previewOccurrence.unit;

      //fill the notification entities
      const supportNotificationsOccurrenceEntity = new SupportNotificationEntity();

      supportNotificationsOccurrenceEntity.supportNotificationMail =
        createSchedulerInput.notificationTypes?.im ?? false;
      supportNotificationsOccurrenceEntity.supportNotificationIm =
        createSchedulerInput.notificationTypes?.mail ?? false;
      const supportDelayNoticeEntity = new SupportDelayNoticeEntity();

      if (createSchedulerInput?.delayNotice) {
        supportDelayNoticeEntity.supportDelayNoticeValue = createSchedulerInput.delayNotice.value;
        supportDelayNoticeEntity.supportDelayNoticeUnit = createSchedulerInput.delayNotice.unit;
      }
      const supportReminderEntity = new SupportReminderEntity();

      if (createSchedulerInput?.reminder) {
        supportReminderEntity.supportReminderValue = createSchedulerInput.reminder.value;
        supportReminderEntity.supportReminderUnit = createSchedulerInput.reminder.unit;
      }

      // const previewStartDate = getDateDiff(
      //   new Date(),
      //   maintenancePreviewEntity.previewOccurrenceValue,
      //   maintenancePreviewEntity.previewOccurrenceUnit,
      // ).toISOString();
      // //specifically for maintenance
      // schedulerEntity.startDate = previewStartDate;

      return {
        schedulerEntity,
        supportPreviewEntity,
        supportNotificationsOccurrenceEntity,
        supportDelayNoticeEntity,
        supportReminderEntity,
      };
    } catch (e) {
      throw e;
    }
  }
}

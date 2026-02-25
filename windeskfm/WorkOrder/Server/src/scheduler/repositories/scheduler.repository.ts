import { forwardRef, Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { MAINTENANCE_MAIN_NODE_NOT_FOUND, NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import { SchedulerModelClass } from '../model/scheduler.model';
import { ConfigService } from '@nestjs/config';
import { OgmService } from 'src/ogm/ogm.service';
import { ScheduleConnectInput } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { SCHEDULES_MAIN_NODE_NOT_FOUND } from 'src/common/const/custom.scheduler.error';
import schedulerStatusEnum from '../constants/scheduler.status.enum';
import { OneTimeSchedulerEntity } from '../entities/scheduler.entity';
import * as moment from 'moment';
import { NO_OCCURRENCE_DATES_CAN_BE_GENERATED } from '../exceptions/scheduler.exceptions';
import { getDateDiff, nthWeekdayOfMonth, nthWeekdayOfMonth2 } from '../utils/scheduler.helpers';
import * as later from '@breejs/later';

@Injectable()
export class SchedulerRepository extends SchedulerModelClass {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    protected readonly configService: ConfigService,
    private readonly virtualNodeCreator: VirtualNodeCreator,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async findNodes(errorCallback, { rootNodeLabels, rootFilters }) {
    try {
      const nodeRecords = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
        ...rootFilters,
      });

      if (!nodeRecords.length) {
        // throw new Error root not found
        errorCallback();
      }

      return nodeRecords;
    } catch (error) {
      throw error;
    }
  }

  async checkForRootNode(errorCallback, { rootNodeId = null, rootNodeLabels, rootFilters }) {
    try {
      let rootNode;

      //check by id
      if (!rootNodeId) {
        const rootNodeRecord = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
          ...rootFilters,
        });
        rootNode = await rootNodeRecord[0].get('n');
        //  if (!rootNode.length) {
        //     errorCallback();
        //    }
      }
      //check by label
      else rootNode = await this.neo4jService.findByIdAndFilters(rootNodeId, rootNodeLabels, rootFilters);

      return rootNode;
    } catch (error) {
      throw error;
    }
  }

  async addRelation({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }) {
    return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      sourceId,
      sourceLabels,
      { isDeleted: false, isCanceled: false },
      targetId,
      targetLabels,
      { isDeleted: false, isCanceled: false },
      relationName,
      { ...relationProperties },
    );
  }

  async createNode({ labels, properties, ...restOfArgs }) {
    try {
      if (!Object.keys(restOfArgs).includes('dateParams') && !Object.keys(restOfArgs).includes('dateTimeParams'))
        return await this.neo4jService.createNode(properties, labels);
      else
        return await this.neo4jService.createNodeWithDateAttributes(
          properties,
          restOfArgs['dateParams'] ?? [],
          restOfArgs['dateTimeParams'] ?? [],
          labels,
        );
    } catch (e) {
      throw e;
    }
  }

  async createAndConnectVirtualNode({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels, targetUrl },
    virtualNodeContext: { urlType } = { urlType: 'GET' },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }) {
    try {
      await this.virtualNodeCreator.createVirtualNode(
        {
          identifier: sourceId,
          label: sourceLabels,
        },
        [...targetLabels, Neo4jLabelEnum.VIRTUAL],
        {
          referenceId: targetId,
          referenceLabel: targetLabels,
          urlType,
          url: targetUrl,
        },
        relationName,
        {
          ...relationProperties,
        },
      );
    } catch (e) {
      throw e;
    }
  }

  async updateRelatedNode({ node: { id, labels, props = {} }, update: { updatedLabels = [], updatedProps = {} } }) {
    try {
      await this.neo4jService.updateByIdAndFilter(id, labels, props, updatedLabels, updatedProps);
    } catch (e) {
      throw e;
    }
  }

  async getNode({ node: { id = null, labels, props } }) {
    try {
      if (!id) this.neo4jService.findByLabelAndFilters(labels, props);

      return this.neo4jService.findByIdAndFilters(id, labels, props);
    } catch (err) {
      throw err;
    }
  }

  async getRelatedNodes({
    sourceNode: { sourceId, sourceLabels, sourceProps, sourceNodeDateTimeParams },
    targetNode: { targetLabels, targetProps, targetDateTimeParams },
    relation: {
      isReverse = false,
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }: {
    sourceNode: {
      sourceId?: any;
      sourceLabels: any;
      sourceProps: any;
      sourceNodeDateTimeParams?: any;
    };
    targetNode: { targetLabels: any; targetProps: any; targetDateTimeParams?: any };
    relation: {
      isReverse?: any;
      relationName: any;
      relationProperties: any;
    };
  }) {
    try {
      //search by label
      if (!sourceId)
        if (!targetDateTimeParams && !sourceNodeDateTimeParams)
          //search by label without date filters
          return await this.neo4jService.findChildrensByLabelsAndFilters(
            sourceLabels,
            sourceProps,
            targetLabels,
            targetProps,
            relationName,
            relationProperties,
            '',
            isReverse,
          );
        //search with date filters
        else
          return await this.neo4jService.findChildrensByLabelsAndDateFilters(
            sourceLabels,
            sourceProps,
            sourceNodeDateTimeParams,
            targetLabels,
            targetProps,
            targetDateTimeParams,
            relationName,
            relationProperties,
            '',
            isReverse,
          );

      return await this.neo4jService.findChildrensByIdAndFilters(
        sourceId,
        sourceLabels,
        sourceProps,
        targetLabels,
        targetProps,
        relationName,
        relationProperties,
        '',
        isReverse,
      );
    } catch (err) {
      throw err;
    }
  }

  async connectSchedulerWithNode({
    scheduler,
    connectPayload,
  }: {
    scheduler: {
      id: number;
    };
    connectPayload: ScheduleConnectInput;
  }) {
    try {
      return await this.SchedulerModel.update({
        where: {
          id: scheduler.id,
          isDeleted: false,
          isCanceled: false,
        },
        connect: connectPayload,
      });
    } catch (e) {
      throw e;
    }
  }

  async createSchedulerNode({ realm, entity }) {
    try {
      //check for schedules root node
      const schedulesRootNode = await this.checkForRootNode(SCHEDULES_MAIN_NODE_NOT_FOUND, {
        rootNodeLabels: [Neo4jLabelEnum.SCHEDULES],
        rootFilters: { realm, isDeleted: false, isCanceled: false },
      });

      //create the scheduler node
      const schedulerNode = await this.createNode({
        labels: [Neo4jLabelEnum.SCHEDULE],
        properties: {
          ...entity,
          startDate: moment(entity.startDate).toISOString(),
          endDate: moment(entity.entity).toISOString(),
        },
        // dateTimeParams: ['startDate', 'previewStartDate', 'endDate'],
      });
      //connect to root node
      await this.addRelation({
        sourceNode: {
          sourceId: schedulesRootNode.identity.low,
          sourceLabels: schedulesRootNode.labels,
        },
        targetNode: {
          targetId: schedulerNode.identity.low,
          targetLabels: schedulerNode.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });

      await this.SchedulerModel.update({
        selectionSet: `{
          __typename
        }`,
        where: {
          id: schedulerNode.identity.low,
        },
        update: {
          Status: [
            {
              connect: [
                {
                  where: {
                    node: { name: schedulerStatusEnum.ACTIVE },
                  },
                  edge: { isDeleted: false, isCanceled: false },
                },
              ],
            },
          ],
        },
      });
      return schedulerNode;
    } catch (e) {
      throw e;
    }
  }

  async createSubSchedule({
    realm,
    targetId,
    schedulerHandlerKey,
    oneTimeOccurrence,
    startDate,
    targetLabels,
    endDate,
    name,
    parentScheduler,
    connectPayload,
  }) {
    try {
      console.log('createSubSchedule');
      //check for schedules root node
      const schedulesRootNode = await this.checkForRootNode(SCHEDULES_MAIN_NODE_NOT_FOUND, {
        rootNodeLabels: [Neo4jLabelEnum.SCHEDULES],
        rootFilters: { realm, isDeleted: false, isCanceled: false },
      });

      //fill schedule entity with input

      const schedulerEntity = new OneTimeSchedulerEntity();
      schedulerEntity.oneTimeOccurrenceDateTime = oneTimeOccurrence;
      //fill the common fields
      schedulerEntity.name = name;
      schedulerEntity.startDate = startDate;
      schedulerEntity.endDate = endDate;
      schedulerEntity.recurrenceType = 'ONE_TIME';
      schedulerEntity.trId = parentScheduler.trId;
      //handler
      schedulerEntity.targetLabels = targetLabels;
      schedulerEntity.targetId = targetId;
      schedulerEntity.schedulerHandlerKey = schedulerHandlerKey;

      //create the scheduler node
      const schedulerNode = await this.createNode({
        labels: [Neo4jLabelEnum.SUB_SCHEDULE],
        properties: {
          ...schedulerEntity,
        },
        // dateTimeParams: ['startDate', 'endDate'],
      });
      await this.SubSchedulerModel.update({
        where: {
          id: schedulerNode.identity.low,
        },
        update: {
          oneTimeOccurrenceDateTime: schedulerEntity.oneTimeOccurrenceDateTime,
        },
      });

      //connect to parent node
      await this.addRelation({
        sourceNode: {
          sourceId: parentScheduler.id,
          sourceLabels: parentScheduler.labels,
        },
        targetNode: {
          targetId: schedulerNode.identity.low,
          targetLabels: schedulerNode.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });

      //connect to root node
      await this.addRelation({
        sourceNode: {
          sourceId: schedulesRootNode.identity.low,
          sourceLabels: schedulesRootNode.labels,
        },
        targetNode: {
          targetId: schedulerNode.identity.low,
          targetLabels: schedulerNode.labels,
        },
        relation: {
          relationName: RelationName.PARENT_OF,
        },
      });
      await this.SubSchedulerModel.update({
        where: {
          id: schedulerNode.identity.low,
          isDeleted: false,
          isCanceled: false,
        },
        update: {
          Status: [
            {
              connect: [
                {
                  edge: { isDeleted: false, isCanceled: false },
                  where: { node: { name: schedulerStatusEnum.ACTIVE } },
                },
              ],
            },
          ],
        },
        connect: connectPayload,
      });

      return {
        id: schedulerNode.identity.low,
        labels: schedulerNode.labels,
        properties: schedulerNode.properties,
      };
    } catch (e) {
      throw e;
    }
  }

  async getDailyScheduledDates(scheduleRecord) {
    try {
      const timeString = scheduleRecord.properties.dailyOccurrenceTime;
      const hasAccelerator = scheduleRecord.properties.hasAccelerator;
      const speedChangeType = scheduleRecord.properties.speedChangeType;

      let startDate = new Date(
        moment(scheduleRecord.properties.startDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );
      let endDate = new Date(
        moment(scheduleRecord.properties.endDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );

      if (hasAccelerator) {
        startDate = getDateDiff(
          startDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType === 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );
        endDate = getDateDiff(
          endDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType === 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );
      }
      const timeStringHour = startDate.getHours();
      const timeStringMinute = startDate.getMinutes();
      const schedule = { schedules: [{ h: [~~timeStringHour], m: [~~timeStringMinute] }] };
      const maxRangeOutputs = 1000;
      const occurrences = [];

      const firstDateSeries = later
        .schedule(schedule)
        .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
      firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
      occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

      for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
        const nextOccurrences = later
          .schedule(schedule)
          .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
        occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
      }
      console.log({ occurrences });
      return occurrences;
    } catch (e) {
      throw e;
    }
  }

  closestDateToWeekday(weekdayName, timeString) {
    const weekdays = ['saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const currentDate = new Date();
    const timeStringHour = timeString.split(':')[0];
    const timeStringMinute = timeString.split(':')[1];
    currentDate.setUTCHours(timeStringHour, timeStringMinute, 0, 0);
    const targetWeekday = weekdays.indexOf(weekdayName.toLowerCase());
    if (targetWeekday === -1) {
      throw Error('Invalid weekday name');
    }
    const daysUntilTarget = (targetWeekday - currentDate.getDay() + 7) % 7;
    currentDate.setDate(currentDate.getDate() + daysUntilTarget);
    return currentDate;
  }

  async getWeeklyScheduledDates(scheduleRecord) {
    try {
      //js get Day :  An integer, between 0 and 6, representing the day of the week
      //for the given date according to local time: 0 for Sunday, 1 for Monday, 2 for Tuesday, and so on.
      const timeString = scheduleRecord.properties.timeString;
      const hasAccelerator = scheduleRecord.properties.hasAccelerator;
      const speedChangeType = scheduleRecord.properties.speedChangeType;

      let startDate = new Date(
        moment(scheduleRecord.properties.startDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );
      let endDate = new Date(
        moment(scheduleRecord.properties.endDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );

      console.log({ timeString, hasAccelerator, speedChangeType, startDate, endDate });
      if (hasAccelerator) {
        startDate = getDateDiff(
          startDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType === 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );
        endDate = getDateDiff(
          endDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType !== 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );
      }
      console.log({ timeString, hasAccelerator, speedChangeType, startDate, endDate });

      const scheduledWeekDays = scheduleRecord.properties.weeklyOccurrenceOccurrenceDays;
      const scheduledTimeString = scheduleRecord.properties.timeString;
      let occurrenceHour, occurrenceMinute;
      const occurrenceWeekDays = [];
      console.log({ scheduledWeekDays, scheduledTimeString });

      scheduledWeekDays.map((weekDay) => {
        console.log({ scheduledWeekDays });

        if (hasAccelerator) {
          const occurrenceDate = this.closestDateToWeekday(weekDay, scheduledTimeString);
          const acceleratedOrDeceleratedDAte = getDateDiff(
            occurrenceDate,
            scheduleRecord.properties.acceleratorValue,
            scheduleRecord.properties.acceleratorUnit,
            speedChangeType === 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
          );
          occurrenceHour = startDate.getHours();
          occurrenceMinute = startDate.getMinutes();
          occurrenceWeekDays.push(acceleratedOrDeceleratedDAte.getDay());
        }

        //
        else {
          const occurrenceDate = this.closestDateToWeekday(weekDay, scheduledTimeString);
          occurrenceHour = startDate.getHours();
          occurrenceMinute = startDate.getMinutes();
          occurrenceWeekDays.push(occurrenceDate.getDay());
        }
      });
      const occurrences = [];

      occurrenceWeekDays.map((weekDay) => {
        const schedule = { schedules: [{ h: [~~occurrenceHour], m: [~~occurrenceMinute], dw: [weekDay] }] };
        console.log(JSON.stringify(schedule));
        const maxRangeOutputs = 1000;
        const firstDateSeries = later
          .schedule(schedule)
          .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
        firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
        occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

        for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
          const nextOccurrences = later
            .schedule(schedule)
            .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
          occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
        }
      });

      return occurrences;
    } catch (e) {
      throw e;
    }
  }

  async getMonthlyScheduledDates(scheduleRecord) {
    try {
      // ;

      let occurrences = [];
      //js get Day :  An integer, between 0 and 6, representing the day of the week
      //for the given date according to local time: 0 for Sunday, 1 for Monday, 2 for Tuesday, and so on.
      const timeString = scheduleRecord.properties.timeString;
      const hasAccelerator = scheduleRecord.properties.hasAccelerator;
      const speedChangeType = scheduleRecord.properties.speedChangeType;
      console.log(scheduleRecord.properties.startDate);
      console.log(timeString);

      let startDate = new Date(
        moment(scheduleRecord.properties.startDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );
      let endDate = new Date(
        moment(scheduleRecord.properties.endDate.split('T').shift() + ' ' + timeString).toISOString(true),
      );

      const schedulerProps = scheduleRecord.properties;

      // get years range between two dates
      const getYearsRange = (startDate, endDate) => {
        const startYear = startDate.getFullYear();
        const endYear = endDate.getFullYear();
        const yearRange = [];
        for (let year = startYear; year <= endYear; year++) {
          yearRange.push(year);
        }
        return yearRange;
      };
      const splitDatesByYears = (start: Date, end: Date) => {
        const startYear = start.getFullYear();
        const endYear = end.getFullYear();
        const yearRange = getYearsRange(start, end);

        const dateIntervals = yearRange.map((year, index) => {
          const startDate = index === 0 ? start : new Date(year, 0, 1);
          const endDate = index === yearRange.length - 1 ? end : new Date(year, 11, 31);
          return [startDate, endDate];
        });

        const formattedDateIntervals = dateIntervals.map((interval) => {
          return interval.map((date) => {
            return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
          });
        });

        return formattedDateIntervals;
      };

      if (hasAccelerator) {
        startDate = getDateDiff(
          startDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType === 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );
        endDate = getDateDiff(
          endDate,
          scheduleRecord.properties.acceleratorValue,
          scheduleRecord.properties.acceleratorUnit,
          speedChangeType !== 'ACCELERATED' ? 'SUBTRACT' : 'ADD',
        );

        const hasAnSpecifiedDate = Object.prototype.hasOwnProperty.call(schedulerProps, 'monthlyOccurrenceExactValue');
        // return specific dates
        if (hasAnSpecifiedDate) {
          //if has day of month as value
          // check if value is a day date
          //or last and days until last (last,last1,last2)
          const isADayNumber = !isNaN(parseInt(schedulerProps['monthlyOccurrenceExactValue']));
          if (isADayNumber) {
            const schedule = {
              schedules: [
                {
                  h: [~~startDate.getHours()],
                  m: [~~startDate.getMinutes()],
                  M: schedulerProps['monthlyOccurrenceMonths'],
                  D: [~~schedulerProps['monthlyOccurrenceExactValue']],
                },
              ],
            };
            console.log(schedule);
            const maxRangeOutputs = 1000;
            const firstDateSeries = later
              .schedule(schedule)
              .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
            firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
            occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

            for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
              const nextOccurrences = later
                .schedule(schedule)
                .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
              occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
            }
            return occurrences;
          }
          // handle the last,last1,last2 here
          else if (!isADayNumber) {
            let schedule, firstDateSeries;
            const maxRangeOutputs = 1000;

            switch (schedulerProps['monthlyOccurrenceExactValue']) {
              case 'last':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences;
              case 'last1':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences.map((date) => moment(date).subtract(1, 'day').toDate());
              case 'last2':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences.map((date) => moment(date).subtract(2, 'day').toDate());
            }
          }
        }

        //if the day of execution is stored like first .... last SUNDAY of month
        else if (schedulerProps?.monthlyOccurrenceWeekDay && schedulerProps?.monthlyOccurrenceWeekDayPosition) {
          const weekdayPositions = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'LAST'];
          const weekdays = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
          console.log(`++++++++++++++++++++++++`, schedulerProps.monthlyOccurrenceWeekDay);
          const yearlyRangeOfSchedule = splitDatesByYears(startDate, endDate);
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          yearlyRangeOfSchedule.map(([startOfRange, _endOfRange]) => {
            const datesInterval = schedulerProps.monthlyOccurrenceMonths.map((monthNumericValue) => {
              return nthWeekdayOfMonth2(
                weekdays.findIndex(
                  (wd) => wd.toLowerCase() === String(schedulerProps.monthlyOccurrenceWeekDay.toLowerCase()),
                ),
                weekdayPositions.findIndex(
                  (wdp) => wdp.toLowerCase() === schedulerProps.monthlyOccurrenceWeekDayPosition.toLowerCase(),
                ) + 1,
                new Date(`${new Date(startOfRange).getFullYear()}/${monthNumericValue}/1`),
                startDate,
                endDate,
              );
            });
            occurrences.push(...datesInterval.filter((v) => v !== null));
          });

          occurrences = occurrences.map((date) =>
            getDateDiff(date, schedulerProps.acceleratorValue, schedulerProps.acceleratorUnit).toISOString(),
          );
        }
        return occurrences;
      } else {
        const hasAnSpecifiedDate = Object.prototype.hasOwnProperty.call(schedulerProps, 'monthlyOccurrenceExactValue');
        // return specific dates
        if (hasAnSpecifiedDate) {
          //if has day of month as value
          // check if value is a day date
          //or last and days until last (last,last1,last2)
          const isADayNumber = !isNaN(parseInt(schedulerProps['monthlyOccurrenceExactValue']));
          if (isADayNumber) {
            const schedule = {
              schedules: [
                {
                  h: [~~startDate.getHours()],
                  m: [~~startDate.getMinutes()],
                  D: [~~schedulerProps['monthlyOccurrenceExactValue']],
                  M: schedulerProps.monthlyOccurrenceMonths,
                },
              ],
            };
            const maxRangeOutputs = 1000;
            const firstDateSeries = later
              .schedule(schedule)
              .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
            firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
            occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

            for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
              const nextOccurrences = later
                .schedule(schedule)
                .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
              occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
            }
            return occurrences;
          }
          // handle the last,last1,last2 here
          else if (!isADayNumber) {
            let schedule, firstDateSeries;
            const maxRangeOutputs = 1000;

            switch (schedulerProps['monthlyOccurrenceExactValue']) {
              case 'last':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences;
              case 'last1':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences.map((date) => moment(date).subtract(1, 'day').toDate());
              case 'last2':
                schedule = {
                  schedules: [
                    {
                      h: [~~startDate.getHours()],
                      m: [~~startDate.getMinutes()],
                      D: [0],
                      M: schedulerProps.monthlyOccurrenceMonths,
                    },
                  ],
                };
                firstDateSeries = later
                  .schedule(schedule)
                  .nextRange(maxRangeOutputs, new Date(startDate), new Date(endDate)) as Date[] | number;
                firstDateSeries === 0 && NO_OCCURRENCE_DATES_CAN_BE_GENERATED();
                occurrences.push(...((firstDateSeries as Date[]).map((v) => v[0]) as Date[]));

                for (let i = 0; (i + 1) * maxRangeOutputs <= occurrences.length; i++) {
                  const nextOccurrences = later
                    .schedule(schedule)
                    .nextRange(maxRangeOutputs, occurrences[occurrences.length - 1], endDate);
                  occurrences.push(...((nextOccurrences as Date[]).map((v) => v[0]) as Date[]));
                }
                return occurrences.map((date) => moment(date).subtract(2, 'day').toDate());
            }
          }
        }

        //if the day of execution is stored like first .... last SUNDAY of month
        else if (schedulerProps?.monthlyOccurrenceWeekDay && schedulerProps?.monthlyOccurrenceWeekDayPosition) {
          const weekdayPositions = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'LAST'];
          const weekdays = ['SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];

          const yearlyRangeOfSchedule = splitDatesByYears(startDate, endDate);
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          yearlyRangeOfSchedule.map(([startOfRange, _endOfRange]) => {
            console.log(
              weekdays.findIndex(
                (wd) => wd.toLowerCase() === String(schedulerProps.monthlyOccurrenceWeekDay.toLowerCase()),
              ),
              weekdayPositions.findIndex(
                (wdp) => wdp.toLowerCase() === schedulerProps.monthlyOccurrenceWeekDayPosition.toLowerCase(),
              ) + 1,
              new Date(
                `${new Date(startOfRange).getFullYear()}/${12}/1 ${startDate.getHours()}:${startDate.getMinutes()}`,
              ),
              new Date(
                `${new Date(startOfRange).getFullYear()}/${new Date(startOfRange).getMonth() + 1}/${new Date(
                  startOfRange,
                ).getDate()} ${startDate.getHours()}:${startDate.getMinutes()}`,
              ),
            );

            const startMonth = new Date(startOfRange).getMonth() + 1;
            const endMonth = new Date(_endOfRange).getMonth() + 1;

            // filter months by start and end date
            const datesInterval = schedulerProps.monthlyOccurrenceMonths
              .filter((monthNUmericValue) => monthNUmericValue >= startMonth && monthNUmericValue <= endMonth)
              .map((monthNumericValue) => {
                return nthWeekdayOfMonth2(
                  weekdays.findIndex(
                    (wd) => wd.toLowerCase() === String(schedulerProps.monthlyOccurrenceWeekDay.toLowerCase()),
                  ),
                  weekdayPositions.findIndex(
                    (wdp) => wdp.toLowerCase() === schedulerProps.monthlyOccurrenceWeekDayPosition.toLowerCase(),
                  ) + 1,
                  new Date(
                    `${new Date(
                      startOfRange,
                    ).getFullYear()}/${monthNumericValue}/1 ${startDate.getHours()}:${startDate.getMinutes()}`,
                  ),
                  new Date(
                    `${new Date(startOfRange).getFullYear()}/${new Date(startOfRange).getMonth() + 1}/${new Date(
                      startOfRange,
                    ).getDate()} ${startDate.getHours()}:${startDate.getMinutes()}`,
                  ),
                  // endate
                  new Date(
                    `${new Date(_endOfRange).getFullYear()}/${new Date(_endOfRange).getMonth() + 1}/${new Date(
                      _endOfRange,
                    ).getDate()} ${startDate.getHours()}:${startDate.getMinutes()}`,
                  ),
                );
              });

            occurrences.push(...datesInterval.filter((v) => v !== null));
          });
        }
        return occurrences;
      }
    } catch (e) {
      throw e;
    }
  }
}

import { Inject, Injectable } from '@nestjs/common';

import { RepositoryEnums } from 'src/common/const/repository.enum';

import { CreateSlaCalendarInput, WorkingHoursInput } from 'src/graphql/gql-types';

import { SlaCalendarRepository } from './sla.calendar.repository';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { SlaCalendar } from './entities/sla.calendar.entity';
import { WeekdayMain } from './entities/weekday.entity';
import { Day } from './entities/day.entity';
import {
  DayParentOfWorkingHourUpdateFieldInput,
  DayParentOfWorkingHourCreateFieldInput,
  SlaCalendarParentOfDayUpdateFieldInput,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
import * as moment from 'moment';
import { LocalDateTime } from 'src/graphql/gql-types';
import neo4j from 'neo4j-driver';
import { zipAll } from 'rxjs';

function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}

@Injectable()
export class SlaCalendarService {
  /**
   * Get taskRepository instance from BaseInterfaceRepository
   * @param {SlaInterface} TaskInterface
   */
  constructor(
    @Inject(RepositoryEnums.SLA_CALENDAR)
    private readonly slaCalendarRepository: SlaCalendarRepository,
    private readonly neo4jService: Neo4jService,
  ) {}

  async createSlaCalendar(createSlaCalendarInput: CreateSlaCalendarInput, header) {
    try {
      const { realm, user } = header;

      const slaEntity = new SlaCalendar();
      const slaFinalObject = assignDtoPropToEntity(slaEntity, createSlaCalendarInput);

      console.log(JSON.stringify('****', slaFinalObject));

      const slaCalendarNode = await this.slaCalendarRepository.slaCalendarModel.create({
        input: [
          {
            ...slaFinalObject,
            isDeleted: false,
            isCanceled: false,

            childOfSlaCalendarMain: {
              connect: [
                {
                  where: { node: { realm, isDeleted: false, isCanceled: false } },
                  edge: { isDeleted: false, isCanceled: false },
                  overwrite: false,
                },
              ],
            },
          },
        ],
      });

      const weekdayNode = await this.slaCalendarRepository.weekdayModel.find({
        where: {
          isDeleted: false,
          isCanceled: false,
        },
      });

      //Copy the days under WeekdayMain_en to the newly created calendar node
      await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
        weekdayNode[0].id,
        slaCalendarNode.slaCalendars[0].id,
        'PARENT_OF',
      );

      return slaCalendarNode.slaCalendars[0];
    } catch (e) {
      throw e;
    }
  }

  async updateSlaCalendar(updateSlaCalendar: CreateSlaCalendarInput, headers) {
    try {
      const { realm } = headers;
      const slaCalendarNode = this.slaCalendarRepository.slaCalendarModel.update({
        where: {
          id: updateSlaCalendar.id,
        },
        update: {
          ...updateSlaCalendar,
        },
      });

      return slaCalendarNode;
    } catch (error) {
      throw error;
    }
  }

  async deleteSlaCalendar(deleteSlaCalendar: CreateSlaCalendarInput, headers) {
    try {
      const { realm } = headers;

      const slaCalendarNode = this.slaCalendarRepository.slaCalendarModel.update({
        where: {
          id: deleteSlaCalendar.id,
        },
        update: {
          isDeleted: true,
          isCanceled: false,
        },
      });

      return slaCalendarNode;
    } catch (error) {
      throw error;
    }
  }

  async setWorkingHours(setWorkingHoursInput: WorkingHoursInput, header) {
    try {
      const dayEntity = new Day();
      const dayFinalObject = assignDtoPropToEntity(dayEntity, setWorkingHoursInput);

      let startTime = moment
        .tz(moment().set('hour', 0).set('minute', 0).set('second', 0).set('millisecond', 0), 'UTC')
        .toISOString(true)
        .slice(0, -6);
      let endTime = moment
        .tz(moment().set('hour', 23).set('minute', 59).set('second', 59).set('millisecond', 999), 'UTC')
        .toISOString(true)
        .slice(0, -6);

      let startTimeUTC = await this.neo4jService.getLocalDateTime(startTime);
      let endTimeUTC = await this.neo4jService.getLocalDateTime(endTime);

      const allDayWorkingHour = {
        startTime: startTimeUTC,
        endTime: endTimeUTC,
        isDeleted: false,
        isCanceled: false,
      };

      const weekDayMainNode = await this.slaCalendarRepository.slaCalendarModel.update({
        where: {
          id: dayFinalObject.slaCalendarId,
        },
        update: {
          parentOfDay: await Promise.all(
            dayFinalObject.workingDays.map(async (workingDay): Promise<SlaCalendarParentOfDayUpdateFieldInput> => {
              return {
                where: {
                  node: { code: workingDay.day },
                },
                update: {
                  node: {
                    parentOfWorkingHour: [
                      // Update existing working hour nodes for the updated working hours
                      ...(await Promise.all(
                        workingDay.updated.map(
                          async (updatedWorkingHour): Promise<DayParentOfWorkingHourUpdateFieldInput> => ({
                            where: { node: { id: updatedWorkingHour.id } },
                            update: {
                              node: {
                                startTime: convertStringToLocalDateTime(
                                  moment
                                    .tz(updatedWorkingHour.workingHours.startTime, 'UTC')
                                    .toISOString(true)
                                    .slice(0, -6),
                                ),
                                endTime: convertStringToLocalDateTime(
                                  moment
                                    .tz(updatedWorkingHour.workingHours.endTime, 'UTC')
                                    .toISOString(true)
                                    .slice(0, -6),
                                ),
                              },
                            },
                          }),
                        ),
                      )),

                      // Set isDeleted to true for the deleted working hours
                      ...(await Promise.all(
                        workingDay.deleted.map(
                          async (deletedWorkingHour): Promise<DayParentOfWorkingHourUpdateFieldInput> => ({
                            where: { node: { id: deletedWorkingHour } },
                            update: {
                              edge: { isDeleted: true, isCanceled: false },
                              node: { isDeleted: true, isCanceled: false },
                            },
                          }),
                        ),
                      )),
                    ],
                  },
                },
              };
            }),
          ),
        },
      });

      let willAddedWorkingHours = [];
      for (let wd in setWorkingHoursInput?.workingDays) {
        if (setWorkingHoursInput?.workingDays[wd]?.added && setWorkingHoursInput?.workingDays[wd]?.added?.length > 0) {
          for (let wh in setWorkingHoursInput?.workingDays[wd]?.added) {
            willAddedWorkingHours.push({
              day: setWorkingHoursInput?.workingDays[wd].day,
              added: setWorkingHoursInput?.workingDays[wd].added[wh],
            });
          }
        }
      }
      if (willAddedWorkingHours?.length > 0) {
        await this.slaCalendarRepository.workingHoursModel.create({
          input: willAddedWorkingHours.map((willAddedWorkingHour) => {
            return {
              startTime: convertStringToLocalDateTime(
                moment.tz(willAddedWorkingHour?.added?.startTime, 'UTC').toISOString(true).slice(0, -6),
              ),
              endTime: convertStringToLocalDateTime(
                moment.tz(willAddedWorkingHour?.added?.endTime, 'UTC').toISOString(true).slice(0, -6),
              ),
              updatedAt: convertStringToLocalDateTime(moment.tz(moment(), 'UTC').toISOString(true).slice(0, -6)),
              isDeleted: false,
              isCanceled: false,
              isAllDay: false,
              childOfDay: {
                connect: [
                  {
                    where: {
                      node: {
                        code: willAddedWorkingHour?.day,
                        isDeleted: false,
                        isCanceled: false,
                        childOfSlaCalendarConnection_SOME: {
                          edge: { isDeleted: false, isCanceled: false },
                          node: { id: dayFinalObject.slaCalendarId, isDeleted: false, isCanceled: false },
                        },
                      },
                    },
                    edge: { isDeleted: false, isCanceled: false },
                  },
                ],
              },
            };
          }),
        });
      }

      // Check if isAllDay is true and update the nodes accordingly
      await Promise.all(
        setWorkingHoursInput.workingDays.map(async (workingDay) => {
          if (workingDay.isAllDay) {
            // Update all existing nodes to be deleted and add 24hr workingHour
            const updatedNodes = await this.slaCalendarRepository.slaCalendarModel.update({
              where: {
                id: dayFinalObject.slaCalendarId,
              },
              update: {
                parentOfDay: [
                  {
                    where: {
                      node: { code: workingDay.day },
                    },
                    update: {
                      node: {
                        parentOfWorkingHour: [
                          {
                            where: {
                              node: { isDeleted: false, isCanceled: false },
                            },
                            update: {
                              edge: { isDeleted: true, isCanceled: false },
                              node: { isDeleted: true, isCanceled: false },
                            },
                            create: [
                              {
                                edge: { isDeleted: false, isCanceled: false },
                                node: allDayWorkingHour,
                              },
                            ],
                          },
                        ],
                      },
                    },
                  },
                ],
              },
            });

            return updatedNodes;
          }
        }),
      );

      return weekDayMainNode;
    } catch (error) {
      throw error;
    }
  }
}

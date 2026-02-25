import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable } from '@nestjs/common';
import { SchedulerRepository } from './repositories/scheduler.repository';
import { RepositoryEnums } from '../common/const/repository.enum';
import { Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Queues } from '../common/const/queue.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { WorkOrderTopics } from '../common/const/kafta.topic.enum';
import schedulerStatusEnum from './constants/scheduler.status.enum';
import * as moment from 'moment-timezone';

@Injectable()
@Processor('scheduler-jobs')
export class SchedulerJobsProcessor {
    constructor(
        @Inject(RepositoryEnums.SCHEDULER)
        private readonly schedulerRepository: SchedulerRepository,
        @InjectQueue(Queues.MAINTENANCE)
        private readonly maintenanceQueue: Queue,
        @InjectQueue(Queues.SUPPORT)
        private readonly supportQueue: Queue,
        private readonly kafkaService: NestKafkaService,
    ) { }

    @Process('handle-scheduler-cron-tasks')
    async handleSchedulerCronTasks(job: Job) {
        try {
            console.log('Processing scheduler jobs:', job.id);
      
            // Aynı job type'ının başka bir instance'da çalışıp çalışmadığını kontrol et
            const activeJobs = await job.queue.getActive();
            const sameJobRunning = activeJobs.some(activeJob => 
              activeJob.id !== job.id && 
              activeJob.name === 'handle-scheduler-cron-tasks'
            );
            
            if (sameJobRunning) {
              console.log('Scheduler jobs already running, skipping...');
              return;
            }
      
            console.log('Starting scheduler jobs...');
            await this.handleMaintenanceSubScheduleTasks();
            await this.handleSupportSubScheduleTasks();
            console.log('Scheduler jobs completed successfully');
        } catch (e) {
            await this.kafkaService.producerSendMessage(WorkOrderTopics.WORKORDER_EXCEPTIONS, JSON.stringify(e));
        }
    }

    async handleMaintenanceSubScheduleTasks() {
        try {
            const nextMinute = moment
                .utc()
                .set({ second: 0, millisecond: 0 })
                .add(1, 'minute')
                .toISOString()
                .replace('Z', '');

            const subScheduleNodes = await this.schedulerRepository.SubSchedulerModel.find({
                selectionSet: `
        {
          id
          name
          targetId
          targetLabels
          schedulerHandlerKey
          labels
          planConnection {
            edges {
              id
              dateTime
              isDone
            }
          }
        }
        `,
                where: {
                    isDeleted: false,
                    isCanceled: false,
                    schedulerHandlerKey: 'CREATE_MAINTENANCE_TASK',
                    oneTimeOccurrenceDateTime_LT: nextMinute,
                    StatusConnection_SOME: {
                        edge: {
                            isDeleted: false,
                            isCanceled: false,
                        },
                        node: {
                            name: schedulerStatusEnum.ACTIVE,
                        },
                    },
                    planConnection_SINGLE: {
                        edge: {
                            isDone: false,
                        },
                    },
                },
            });
            const handleScheduleExecution = async ({ event, payload }) => {
                return await this.maintenanceQueue.add(event, payload, { delay: 15000 });
            };
            await Promise.all(
                subScheduleNodes.map(async (schedule) => {
                    schedule.planConnection.edges.map(async (edge) => {
                        const handlersPayload = {
                            event: schedule.schedulerHandlerKey,
                            payload: {
                                schedulerRecord: schedule,
                                targetId: schedule.targetId,
                                targetLabels: schedule.targetLabels,
                                schedulerHandlerKey: schedule.schedulerHandlerKey,
                            },
                        };
                        await handleScheduleExecution(handlersPayload);
                        await this.schedulerRepository.SubSchedulerModel.update({
                            where: {
                                id: schedule.id,
                                planConnection_SINGLE: {
                                    edge: {
                                        id: edge.id,
                                    },
                                },
                            },
                            update: {
                                Status: [
                                    {
                                        update: { edge: { isDeleted: true, isCanceled: false } },
                                        connect: [
                                            {
                                                edge: { isDeleted: false, isCanceled: false },
                                                where: { node: { name: schedulerStatusEnum.FINISHED } },
                                            },
                                        ],
                                    },
                                ],
                                plan: [
                                    {
                                        where: {
                                            edge: {
                                                id: edge.id,
                                            },
                                        },
                                        update: {
                                            edge: {
                                                isDone: true,
                                            },
                                        },
                                    },
                                ],
                            },
                        });
                    });
                }),
            );
        } catch (e) {
            throw e;
        }
    }

    async handleSupportSubScheduleTasks() {
        try {
            const nextMinute = moment
                .utc()
                .set({ second: 0, millisecond: 0 })
                .add(1, 'minute')
                .toISOString()
                .replace('Z', '');

            const subScheduleNodes = await this.schedulerRepository.SubSchedulerModel.find({
                selectionSet: `
        {
          id
          targetId
          name
          targetLabels
          schedulerHandlerKey
          labels
          supportPlanConnection {
            edges {
              id
              dateTime
              isDone
            }
          }
        }
        `,
                where: {
                    isDeleted: false,
                    isCanceled: false,
                    schedulerHandlerKey: 'CREATE_SUPPORT_TASK',
                    oneTimeOccurrenceDateTime_LT: nextMinute,
                    StatusConnection_SOME: {
                        edge: {
                            isDeleted: false,
                            isCanceled: false,
                        },
                        node: {
                            name: schedulerStatusEnum.ACTIVE,
                        },
                    },
                    supportPlanConnection_SINGLE: {
                        edge: {
                            // dateTime_GTE: thisMinute.toISOString().replace('Z',''),
                            isDone: false,
                        },
                    },
                },
            });
            console.log(JSON.stringify(subScheduleNodes, null, 4));
            const handleScheduleExecution = async ({ event, payload }) => {
                return await this.supportQueue.add(event, payload, { delay: 15000 });
            };
            await Promise.all(
                subScheduleNodes.map(async (schedule) => {
                    schedule.supportPlanConnection.edges.map(async (edge) => {
                        const handlersPayload = {
                            event: schedule.schedulerHandlerKey,
                            payload: {
                                schedulerRecord: schedule,
                                targetId: schedule.targetId,
                                targetLabels: schedule.targetLabels,
                                schedulerHandlerKey: schedule.schedulerHandlerKey,
                            },
                        };
                        await handleScheduleExecution(handlersPayload);
                        await this.schedulerRepository.SubSchedulerModel.update({
                            where: {
                                id: schedule.id,
                                supportPlanConnection_SINGLE: {
                                    edge: {
                                        id: edge.id,
                                    },
                                },
                            },
                            update: {
                                Status: [
                                    {
                                        update: { edge: { isDeleted: true, isCanceled: false } },
                                        connect: [
                                            {
                                                edge: { isDeleted: false, isCanceled: false },
                                                where: { node: { name: schedulerStatusEnum.FINISHED } },
                                            },
                                        ],
                                    },
                                ],
                                supportPlan: [
                                    {
                                        where: {
                                            edge: {
                                                id: edge.id,
                                            },
                                        },
                                        update: {
                                            edge: {
                                                isDone: true,
                                            },
                                        },
                                    },
                                ],
                            },
                        });
                    });
                }),
            );
        } catch (e) {
            throw e;
        }
    }
} 
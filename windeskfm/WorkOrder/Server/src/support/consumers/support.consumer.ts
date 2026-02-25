import { Job } from 'bull';
import { Process, Processor } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { SupportService } from '../support.service';
import { SCHEDULER_HANDLERS } from 'src/scheduler/constants/scheduler.status.enum';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { SchedulerService } from 'src/scheduler/scheduler.service';

@Processor(Queues.SUPPORT)
export class SupportConsumer {
  constructor(
    private readonly supportService: SupportService,
    private readonly kafkaService: NestKafkaService,
    private readonly schedulerService: SchedulerService,
  ) {}

  @Process(SCHEDULER_HANDLERS.CREATE_SUPPORT_TASK)
  async handleTaskCreation(job: Job) {
    console.log(`Processing job ${SCHEDULER_HANDLERS.CREATE_SUPPORT_TASK} `);

    await this.supportService.handleTaskCreation({
      payload: job.data,
    });
  }

  @Process(SCHEDULER_HANDLERS.CREATE_SUPPORT_SUBSCHEDULE)
  async createMaintenanceSupportSchedulers(job: Job) {
    try {
      console.log(`Processing job ${SCHEDULER_HANDLERS.CREATE_SUPPORT_SUBSCHEDULE} `);
      await this.schedulerService.createSupportSubSchedulers(job.data);
    } catch (e) {
      await this.kafkaService.producerSendMessage(WorkOrderTopics.WORKORDER_EXCEPTIONS, JSON.stringify(e));
      console.error(`Error processing job ${SCHEDULER_HANDLERS.CREATE_SUPPORT_SUBSCHEDULE}`);
    }
  }
}

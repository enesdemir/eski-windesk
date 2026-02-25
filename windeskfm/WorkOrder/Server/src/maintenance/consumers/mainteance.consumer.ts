import { Job } from 'bull';
import { Process, Processor } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { SchedulerService } from 'src/scheduler/scheduler.service';
import { MaintenanceService } from '../maintenance.service';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { WorkOrderTopics } from 'src/common/const/kafta.topic.enum';
import { SCHEDULER_HANDLERS } from 'src/scheduler/constants/scheduler.status.enum';

@Processor(Queues.MAINTENANCE)
export class MaintenanceConsumer {
  constructor(
    private readonly maintenanceService: MaintenanceService,
    private readonly kafkaService: NestKafkaService,
    private readonly schedulerService: SchedulerService,
  ) {}

  @Process(SCHEDULER_HANDLERS.CREATE_MAINTENANCE_TASK)
  async handleTaskCreation(job: Job) {
    try {
      console.log(`Processing job ${SCHEDULER_HANDLERS.CREATE_MAINTENANCE_TASK} `);

      await this.maintenanceService.handleTaskCreation({
        payload: job.data,
      });
    } catch (e) {
      await this.kafkaService.producerSendMessage(WorkOrderTopics.WORKORDER_EXCEPTIONS, JSON.stringify(e));
    }
  }

  @Process(SCHEDULER_HANDLERS.CREATE_MAINTENANCE_SUBSCHEDULE)
  async createMaintenancePlanSchedulers(job: Job) {
    try {
      console.log(`Processing job ${SCHEDULER_HANDLERS.CREATE_MAINTENANCE_SUBSCHEDULE} `);
      await this.schedulerService.createMaintenanceSubSchedulers(job.data);
    } catch (e) {
      await this.kafkaService.producerSendMessage(WorkOrderTopics.WORKORDER_EXCEPTIONS, JSON.stringify(e));
      console.error(`Error processing job ${SCHEDULER_HANDLERS.CREATE_MAINTENANCE_SUBSCHEDULE}`);
    }
  }


}

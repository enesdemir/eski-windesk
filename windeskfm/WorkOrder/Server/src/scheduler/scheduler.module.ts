import { Module, forwardRef } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { SchedulerResolver } from './scheduler.resolver';
import { SchedulerRepository } from './repositories/scheduler.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { MaintenanceModule } from 'src/maintenance/maintenance.module';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { SchedulerModelClass } from './model/scheduler.model';
import { ConfigModule } from '@nestjs/config';
import { MaintenanceModelClass } from 'src/maintenance/model/maintenance.model';
import { BullModule } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { MaintenanceService } from 'src/maintenance/maintenance.service';

import { SupportModule } from 'src/support/support.module';

import { WorkSpaceModule } from 'src/workspace/workSpace.module';
import { OgmModule } from 'src/ogm/ogm.module';
import { RedisModule } from 'src/redis/redis.module';

// Import scheduler processor
import { SchedulerJobsProcessor } from './scheduler-jobs.processor';

@Module({
  providers: [
    SchedulerModelClass,
    SchedulerService,
    SchedulerResolver,
    // Scheduler processor
    SchedulerJobsProcessor,
    {
      useClass: SchedulerRepository,
      provide: RepositoryEnums.SCHEDULER,
    },
    {
      useClass: VirtualNodeCreator,
      provide: VirtualNodeCreator,
    },
    {
      useClass: BaseRepository,
      provide: BaseRepository,
    },
  ],
  exports: [SchedulerService],
  imports: [
    forwardRef(() => MaintenanceModule),
    ConfigModule,
    WorkSpaceModule,
    OgmModule,
    RedisModule,
    BullModule.registerQueueAsync({
      name: Queues.MAINTENANCE,
    }),
    forwardRef(() => SupportModule),
    ConfigModule,
    BullModule.registerQueueAsync({
      name: Queues.SUPPORT,
    }),
    // Register scheduler-jobs queue
    BullModule.registerQueue({ name: 'scheduler-jobs' }),
  ],
})
export class SchedulerModule {}

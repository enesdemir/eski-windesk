import { Module, forwardRef } from '@nestjs/common';
import { MaintenanceService } from './maintenance.service';
import { MaintenanceResolver } from './maintenance.resolver';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { MaintenanceRepository } from './repositories/maintenance.repository';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { WorkSpaceModule } from 'src/workspace/workSpace.module';
import { TaskModule } from 'src/task/task.module';
import { CheckItemsModule } from 'src/checkitems/checkitems.module';
import { CheckListsModule } from 'src/checkLists/checklists.module';
import { SchedulerModule } from 'src/scheduler/scheduler.module';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { MaintenanceController } from './controllers/maintenance.controller';
import { BullModule } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { MaintenanceConsumer } from './consumers/mainteance.consumer';
import { OgmModule } from 'src/ogm/ogm.module';

@Module({
  controllers: [MaintenanceController],
  providers: [
    MaintenanceResolver,
    MaintenanceService,
    MaintenanceConsumer,
    {
      useClass: MaintenanceRepository,
      provide: RepositoryEnums.MAINTENANCE,
    },
    {
      useClass: VirtualNodeCreator,
      provide: VirtualNodeCreator,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    {
      provide: BaseRepository,
      useClass: BaseRepository,
    },
  ],
  imports: [
    ConfigModule,
    HttpModule,
    OgmModule,
    WorkSpaceModule,
    forwardRef(() => SchedulerModule),
    TaskModule,
    CheckItemsModule,
    CheckListsModule,
    BullModule.registerQueueAsync({
      name: Queues.MAINTENANCE,
    }),
  ],
  exports: [MaintenanceService],
})
export class MaintenanceModule {}

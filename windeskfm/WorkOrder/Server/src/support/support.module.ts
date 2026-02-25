import { Module, forwardRef } from '@nestjs/common';
import { SupportService } from './support.service';
import { SupportResolver } from './support.resolver';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SupportRepository } from './repositories/support.repository';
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
import { SupportController } from './controllers/support.controller';
import { BullModule } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { SupportConsumer } from './consumers/support.consumer';
import { OgmModule } from 'src/ogm/ogm.module';

@Module({
  controllers: [SupportController],
  providers: [
    SupportResolver,
    SupportService,
    SupportConsumer,
    {
      useClass: SupportRepository,
      provide: RepositoryEnums.SUPPORT,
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
      name: Queues.SUPPORT, // TODO: SUPPORT
    }),
  ],
  exports: [SupportService],
})
export class SupportModule {}

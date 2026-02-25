import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkFlowModule } from 'src/workflow/workflow.module';
import { WorkSpaceModule } from 'src/workspace/workSpace.module';

import { TaskController } from './controller/V1/task.controller';
import { TaskLazyLoadingController } from './controller/V1/task.lazyloading.controller';
import { TaskListenerController } from './listener/V1/task.listener';

import { TaskModelClass } from './model/task.model';
import { TaskMobileRepository } from './repositories/V1/task.mobile.repository';
import { TaskService } from './service/V1/task.service';
import { WinformDataOperationController } from './winform.data_operation.controller';
import { WinformDataOperationService } from './winform.data_operation.service';
import { WinformDataOperationRepository } from './winform.data_opreation.repository';

import { ClassificationModule } from 'src/classification/classification.module';
import { OgmModule } from 'src/ogm/ogm.module';
import { OrganizationModule } from 'src/organization/organization.module';
import { TaskOGMService } from './service/V1/task.ogm.service';

import { BullModule } from '@nestjs/bull';
import { CallModule } from 'src/call/call.module';
import { Queues } from 'src/common/const/queue.enum';
import { DmnModule } from 'src/dmn/dmn.module';
import { RedisModule } from 'src/redis/redis.module';
import { SlaModule } from 'src/sla/sla.module';
import { SlaProcessor } from './consumers/sla.queue';
import { TaskProcessor } from './consumers/task.queue';
import { TaskControllerV2 } from './controller/V2/task.controller';
import { UserListener } from './listener/user.listener';
import { TaskListenerControllerV2 } from './listener/V2/task.listener_V2';
import { TaskOGMRepository } from './repositories/V1/task.ogm.repository';
import { TaskRepository } from './repositories/V1/task.repository';
import { TaskRepositoryV2 } from './repositories/V2/task.repository';
import { TaskResolver } from './resolver/V1/task.resolver';
import { TaskServiceV2 } from './service/V2/task.service';

@Module({
  imports: [HttpModule,
    WorkSpaceModule,
    DmnModule,
    WorkFlowModule,
    OrganizationModule,
    OgmModule,
    RedisModule,
    ClassificationModule,
    BullModule.registerQueueAsync({
      name: Queues.SLA_ESCALATION,
      useFactory: () => ({
        defaultJobOptions: {
          removeOnComplete: 500,
          removeOnFail: 250,
        },
      }),
    }),
    BullModule.registerQueueAsync({
      name: Queues.CREATE_TASK,
      useFactory: () => ({
        defaultJobOptions: {
          removeOnComplete: 500,
          removeOnFail: 250,
        },
      }),
    }),
    SlaModule,
    CallModule],
  controllers: [TaskController, TaskControllerV2, TaskListenerController, TaskLazyLoadingController, WinformDataOperationController, TaskListenerControllerV2, UserListener],
  providers: [

    TaskModelClass,
    TaskResolver,
    TaskService,
    TaskServiceV2,
    WinformDataOperationService,
    TaskOGMService,
    TaskOGMRepository,



    {
      provide: RepositoryEnums.TASK,
      useClass: TaskRepository,
    },
    {
      provide: RepositoryEnums.TASK_OGM,
      useClass: TaskOGMRepository,
    },
    {
      provide: RepositoryEnums.TASK_MOBILE,
      useClass: TaskMobileRepository,
    },
    {
      provide: TaskRepositoryV2,
      useClass: TaskRepositoryV2,
    },

    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
    {
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },
    {
      provide: VirtualNodeHandler,
      useClass: VirtualNodeHandler,
    },
    {
      provide: SearchStringRepository,
      useClass: SearchStringRepository,
    },
    {
      provide: LazyLoadingRepository,
      useClass: LazyLoadingRepository,
    },
    {
      provide: RepositoryEnums.WINFORM_TASK_DATA_OPERATION,
      useClass: WinformDataOperationRepository,
    },
    SlaProcessor,
    TaskProcessor,
  ],
  exports: [TaskService, TaskServiceV2, TaskOGMService, TaskOGMRepository, {
    provide: RepositoryEnums.TASK_OGM,
    useClass: TaskOGMRepository,
  }],
})
export class TaskModule { }

import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { HttpModule } from '@nestjs/axios';
import { OgmModule } from 'src/ogm/ogm.module';
import { Neo4jModule } from '@signumtte/sgnm-neo4j/dist';
import { CallService } from './services/call.service';
import { CallRepository } from './repositories/call.repository';
import { CallModelClass } from './model/call.model';
import { TaskResolver } from './resolvers/call.resolver';
import { ClassificationModule } from 'src/classification/classification.module';
import { WorkSpaceModule } from 'src/workspace/workSpace.module';
import { OrganizationModule } from 'src/organization/organization.module';
import { DmnModule } from 'src/dmn/dmn.module';
import { SlaModule } from 'src/sla/sla.module';
import { WorkFlowModule } from 'src/workflow/workflow.module';
import { KafkaModule } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { TaskModule } from 'src/task/task.module';
import { CallController } from './controllers/call.controller';

@Module({
  imports: [
    HttpModule,
    OgmModule,
    forwardRef(() => Neo4jModule),
    forwardRef(() => ClassificationModule),
    forwardRef(() => WorkSpaceModule),
    forwardRef(() => OrganizationModule),
    forwardRef(() => DmnModule),
    forwardRef(() => SlaModule),
    forwardRef(() => WorkFlowModule),
    forwardRef(() => TaskModule),
    KafkaModule,
  ],
  controllers: [CallController],
  providers: [
    CallService, 
    CallRepository, 
    CallModelClass, 
    HttpRequestHandler, 
    TaskResolver,
  ],
  exports: [CallService, CallRepository],
})
export class CallModule {}

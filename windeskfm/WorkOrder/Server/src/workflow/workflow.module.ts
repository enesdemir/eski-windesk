import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkSpaceModule } from 'src/workspace/workSpace.module';

import { WorkFlowController } from './controllers/workflow.controller';
import { WorkFlowRepository } from './repositories/workflow.repository';
import { WorkFlowResolver } from './resolvers/spares.resolvers';
import { WorkFlowService } from './services/workflow.service';
import { WorkFlowModelClass } from './model/workflow.model';
import { OgmService } from 'src/ogm/ogm.service';
import { OgmModule } from 'src/ogm/ogm.module';
//import { TypeListenerController } from './controllers/type.listener';
import { TypeListenerController } from './listener/V2/type.listener';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [WorkFlowController, TypeListenerController],
  providers: [
    WorkFlowModelClass,
    WorkFlowService,
    WorkFlowResolver,
    {
      provide: RepositoryEnums.WORKFLOWS,
      useClass: WorkFlowRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    {
      provide: VirtualNodeHandler,
      useClass: VirtualNodeHandler,
    },
    {
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },
    {
      provide: SearchStringRepository,
      useClass: SearchStringRepository,
    },
  ],
  exports: [WorkFlowService],
})
export class WorkFlowModule {}

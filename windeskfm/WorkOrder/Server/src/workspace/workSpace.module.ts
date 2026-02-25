import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { ContainerController } from './container.controller';
import { ContainerService } from './container.service';
import { WorkSpaceModelClass } from './model/workspace.model';
import { ContainerRepository } from './repositories/container.repository';
import { WorkSpaceRepository } from './repositories/workSpace.repository';
import { WorkSpaceController } from './workSpace.controller';
import { WorkSpaceListenerController } from './workSpace.listener';
import { ContainerListenerController } from './container.listener';
import { WorkSpaceResolver } from './workSpace.resolver';
import { WorkSpaceService } from './workSpace.service';
import { OgmModule } from 'src/ogm/ogm.module';


@Module({
  imports: [HttpModule, OgmModule],
  controllers: [WorkSpaceController, WorkSpaceListenerController, ContainerController, ContainerListenerController],
  providers: [
    WorkSpaceResolver,
    WorkSpaceModelClass,
    WorkSpaceService,
    ContainerService,
    {
      provide: RepositoryEnums.WORKSPACE,
      useClass: WorkSpaceRepository,
    },
    {
      provide: RepositoryEnums.CONTAINER,
      useClass: ContainerRepository,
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
  ],
  exports: [WorkSpaceService],
})
export class WorkSpaceModule {}

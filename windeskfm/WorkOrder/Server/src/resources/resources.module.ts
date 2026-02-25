
import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ResourcesController } from './controllers/resources.controller';

import { ResourcesRepository } from './repositories/resources.repository';
import { ResourcesService } from './services/resources.service';
import { OgmModule } from 'src/ogm/ogm.module';
import { ResourcesOgmRepository } from './repositories/resources.ogm.repository';
import { WorkSpaceEnvironmentModelClass } from './model/resources.model';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { WorkSpaceModule } from 'src/workspace/workSpace.module';
import { ResourcesResolver } from './resources.resolver';
import { ClassificationModule } from 'src/classification/classification.module';

@Module({
  imports: [HttpModule, OgmModule, WorkSpaceModule, ClassificationModule],
  controllers: [ResourcesController],
  providers: [
    ResourcesResolver,
    WorkSpaceEnvironmentModelClass,
    ResourcesService,
   
    {
      provide: RepositoryEnums.RESOURCES,
      useClass: ResourcesRepository,
    },
    {
      provide: RepositoryEnums.RESOURCES_OGM,
      useClass: ResourcesOgmRepository,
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
  exports: [ResourcesService],
})
export class ResourcesModule { }

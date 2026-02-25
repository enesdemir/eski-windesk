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
import { ResourceListenerController } from './controllers/resources.listener';
import { ResourcesResolver } from './resolvers/resources.resolvers';
import { OgmModule } from 'src/ogm/ogm.module';
import { ResourceModelClass } from './model/resource.model';


@Module({
  imports: [HttpModule,OgmModule],
  controllers: [ResourcesController,ResourceListenerController],
  providers: [ ResourcesResolver,
    ResourcesService,
    ResourceModelClass,
    {
      provide: RepositoryEnums.RESOURCES,
      useClass: ResourcesRepository,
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
})
export class ResourcesModule {}

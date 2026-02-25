import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SpareListenerController } from './controllers/spare.listener';
import { SpareController } from './controllers/spare.controller';
import { SpareRepository } from './repositories/spare.repository';
import { SpareService } from './services/spare.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { ListSpareController } from './list-submodule/controllers/list.spare.controller';
import { ListSpareRepository } from './list-submodule/repositories/list.spare.repository';
import { ListSpareService } from './list-submodule/services/list.spare.service';
import { SparesResolver } from './resolvers/spares.resolvers';
import { OgmModule } from '../ogm/ogm.module';

import { SpareModelClass } from './model/spare.model';




@Module({
  imports: [HttpModule,OgmModule],
  controllers: [SpareController, 
    SpareListenerController, ListSpareController],
  providers: [SparesResolver,
    SpareService, ListSpareService, SpareModelClass,
    {
      provide: RepositoryEnums.SPARE,
      useClass: SpareRepository,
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
    {
      provide: RepositoryEnums.LIST_SPARE,
      useClass: ListSpareRepository,
    },
  ],
  exports: [SpareService],
})
export class SpareModule { }

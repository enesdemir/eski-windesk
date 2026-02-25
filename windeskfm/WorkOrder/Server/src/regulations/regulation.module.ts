import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { RegulationRepository } from './repositories/regulations.repository';

import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { RegulationResolver } from './resolvers/regulation.resolvers';
import { RegulationService } from './services/regulation.service';

@Module({
  imports: [HttpModule],
  controllers: [],
  providers: [
    RegulationResolver,
    RegulationService,
    {
      provide: RepositoryEnums.REGULATİONS,
      useClass: RegulationRepository,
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
      provide: BaseRepository,
      useClass: BaseRepository,
    }, {
      useClass: VirtualNodeCreator,
      provide: VirtualNodeCreator,
    },
  ],
  exports: [],
})
export class RegulationModule {}

import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CheckItemsRepository } from './repositories/checkitems.repository';
import { CheckItemsResolver } from './resolvers/checkitems.resolvers';
import { CheckItemsService } from './services/checkitems.service';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { CheckItemModelClass } from './model/CheckItem.model';
import { ConfigModule } from '@nestjs/config';
import { OgmService } from 'src/ogm/ogm.service';
import { OgmModule } from 'src/ogm/ogm.module';

@Module({
  imports: [HttpModule, ConfigModule, OgmModule],
  controllers: [],
  providers: [
    CheckItemsResolver,
    CheckItemsService,
    CheckItemModelClass,
    {
      provide: RepositoryEnums.CHECK_ITEMS,
      useClass: CheckItemsRepository,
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
    },
    {
      useClass: VirtualNodeCreator,
      provide: VirtualNodeCreator,
    },
  ],
  exports: [CheckItemsService],
})
export class CheckItemsModule {}

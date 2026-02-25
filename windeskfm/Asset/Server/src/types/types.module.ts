import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { TypeListenerController } from './controllers/type.listener';
import { TypesController } from './controllers/types.controller';
import { TypesRepository } from './repositories/types.repository';
import { TypesService } from './services/types.service';
import { TypesResolver, MaterialResolver } from './resolvers/types.resolvers';
import { CacheSystemModule } from 'src/cache/cache.module';

@Module({
  imports: [HttpModule,CacheSystemModule],
  controllers: [TypesController, TypeListenerController],
  providers: [
    TypesService,
    TypesResolver,
    MaterialResolver,
    {
      provide: RepositoryEnums.TYPES,
      useClass: TypesRepository,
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
  exports: [TypesService],
})
export class TypesModule {}

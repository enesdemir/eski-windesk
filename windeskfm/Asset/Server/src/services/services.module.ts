import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { TypeListenerController } from './controllers/type.listener';
import { ServicesController } from './controllers/services.controller';
import { ServicesRepository } from './repositories/services.repository';
import { ServicesService } from './services/services.service';

@Module({
  imports: [HttpModule],
  controllers: [ServicesController, TypeListenerController],
  providers: [
    ServicesService,
    {
      provide: RepositoryEnums.SERVICES,
      useClass: ServicesRepository,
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
  exports: [ServicesService],
})
export class ServicesModule {}

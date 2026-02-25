import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ComponentListenerController } from './controllers/component.listener';
import { ComponentController } from './controllers/component.controller';
import { ComponentRepository } from './repositories/component.repository';
import { ComponentService } from './services/component.service';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { ListComponentRepository } from './list-submodule/repositories/list.component.repository';
import { ListComponentController } from './list-submodule/controllers/list.component.controller';
import { ListComponentService } from './list-submodule/services/list.component.service';
import { OgmModule } from 'src/ogm/ogm.module';

@Module({
  imports: [HttpModule,OgmModule],
  controllers: [ComponentController, ComponentListenerController, ListComponentController],
  providers: [
    ComponentService, ListComponentService,
    {
      provide: RepositoryEnums.COMPONENTS,
      useClass: ComponentRepository,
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
      provide: RepositoryEnums.LIST_COMPONENTS,
      useClass: ListComponentRepository,
    },
  ],
  exports: [ComponentService],
})
export class ComponentModule {}

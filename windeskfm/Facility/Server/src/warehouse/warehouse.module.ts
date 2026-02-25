import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { HttpModule } from '@nestjs/axios';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { WareHouseController } from './controllers/warehouse.controller';
import { WareHouseService } from './services/warehouse.service';
import { WarehouseResolver } from './resolvers/warehouse.resolvers';
import { WareHouseRepository } from './repositories/warehouse.repository';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { WareHousesListenerController } from './controllers/warehouse.listener';
import { OgmModule } from 'src/ogm/ogm.module';
//import { WareHouseModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { WareHouseModelClass } from './model/wareHouse.model';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [WareHouseController, WareHousesListenerController],
  providers: [
    WarehouseResolver,
    WareHouseService,
    WareHouseModelClass,
    {
      provide: RepositoryEnums.WAREHOUSE,
      useClass: WareHouseRepository,
    },
    {
      provide: SearchStringRepository,
      useClass: SearchStringRepository,
    },
    {
      provide: VirtualNodeHandler,
      useClass: VirtualNodeHandler,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    {
      provide: VirtualNodeCreator,
      useClass: VirtualNodeCreator,
    },
  ],
  exports: [WareHouseService],
})
export class WareHouseModule {}

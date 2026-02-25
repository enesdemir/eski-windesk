import { Module } from '@nestjs/common';
import { InventoryService } from './services/inventory.service';

import { RepositoryEnums } from 'src/common/const/repository.enum';
import { InventoryRepository } from './repositories/inventory.repository';
import { HttpModule } from '@nestjs/axios';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { InventoryController } from './inventory.controller';
import { UsersModule } from 'src/users/users.module';
import { InventoryListenerController } from './inventory.listener';
import { InventoryResolver, InventoryResolverForResource, MaterialResolver, MaterialResolverForResource, TypeResolver, TypeResolverForResource } from './resolvers/inventory.resolver';
import { OgmModule } from 'src/ogm/ogm.module';
@Module({
  imports: [HttpModule, UsersModule, OgmModule],
  providers: [
    InventoryService,
    InventoryResolver,
    MaterialResolver,
    TypeResolver,
    InventoryResolverForResource,
    MaterialResolverForResource,
    TypeResolverForResource,

    {
      provide: RepositoryEnums.INVENTORY,
      useClass: InventoryRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    {
      provide: VirtualNodeCreator,
      useClass: VirtualNodeCreator,
    },
  ],
  controllers: [InventoryController, InventoryListenerController],
})
export class InventoryModule {}

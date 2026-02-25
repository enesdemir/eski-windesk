import { Args, Context, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { WareHouseService } from '../services/warehouse.service';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { CreateWareHouseInput, Message, UpdateWareHouseInput, WareHouse } from 'src/graphql/gql-types';
import { HttpStatus } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('WareHouse')
export class WarehouseResolver {
  constructor(private readonly warehouseService: WareHouseService) {}

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Query('wareHouses')
  @NoCache()
  async getAllWareHouses(@Context() context): Promise<WareHouse[]> {
    const { language, realm } = context.req.headers;
    const allWh = await this.warehouseService.getAllWareHousesOfRealm({ language, realm });
    return allWh;
  }
  
  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Query('wareHouse')
  @NoCache()
  async wareHouseById(@Args('id', { type: () => Int }) id: number, @Context() context): Promise<WareHouse> {
    const { language, realm } = context.req.headers;
    return await this.warehouseService.findOneNodeById(`${id}`, { language, realm });
  }
  
  @Roles({ roles: [SubRoles.CreateWarehouse] })
  @Mutation('createWareHouse')
  async createWareHouse(
    @Args('createWareHouseInput') createWareHouseInput: CreateWareHouseInput,
    @Context() context,
  ): Promise<WareHouse> {
    const headers = context.req.headers;
    return this.warehouseService.gqlCreate(createWareHouseInput, headers);
  }
  
  @Roles({ roles: [SubRoles.UpdateWarehouse] })
  @Mutation('updateWareHouse')
  async updateWarehouse(
    @Args('updateWareHouseInput') updateWareHouseInput: UpdateWareHouseInput,
    @Context() context,
  ): Promise<WareHouse> {
    const headers = context.req.headers;
    return this.warehouseService.gqlUpdate(updateWareHouseInput, headers);
  }

  @Roles({ roles: [SubRoles.DeleteWarehouse] }) 
  @Mutation('deleteWareHouse')
  async deleteWareHouse(@Args('id') id: string, @Context() context): Promise<Message> {
    const headers = context.req.headers;
    await this.warehouseService.delete(id, headers);
    return {
      status: HttpStatus.OK,
      message: 'Warehouse deleted successfully',
    };
  }

  @ResolveField('location')
  @NoCache()
  async getTypesMaterial(@Parent() wareHouse: WareHouse, @Context() context) {
    const headers = context.req.headers;
    return await this.warehouseService.getWarehouseLocation(wareHouse.id, headers);
  }
}

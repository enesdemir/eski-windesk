import { Resolver, Query, Mutation, Args, Context, Parent, ResolveField } from '@nestjs/graphql';
import { InventoryService } from '../services/inventory.service';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { Inventory, Material, Type, MeasurmentUnit } from 'src/graphql/gql-types';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Inventory')
export class InventoryResolver {
  constructor(private readonly inventoryService: InventoryService) { }
  
  @Roles({ roles: [SubRoles.ReadUser] })
  @Query('userInventory')
  async getUserInventory(
    @AuthenticatedUser() user,
    @Context() context
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub }
    return await this.inventoryService.getUserInventory(context.req.headers);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @ResolveField('materials')
  async getInventorySpares(@Parent() inventory: Inventory, @Context() context) {
    const { id } = inventory;
    return await this.inventoryService.getInventorySpares(id,  context.req.headers );   
  }
}
@Resolver('Material')
export class MaterialResolver {
  constructor(private readonly inventoryService: InventoryService) { }

  //@Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @ResolveField('type')
  async getSpareType(@Parent() material: Material,  @Context() context) {
    
    const { id } = material;
    return await this.inventoryService.getSpareType(id,  context.req.headers);
  }
 
}
@Resolver('Type')
export class TypeResolver {
  constructor(private readonly inventoryService: InventoryService) { }
  
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @ResolveField('measurementUnit')
  async getMeasurmentUnit(@Parent() type: Type,  @Context() context) {
    const { id } = type;
    return await this.inventoryService.getMeasurmentUnit( id,  context.req.headers );
  }
}


@Roles({ roles: [SubRoles.ReadUser] })
@Resolver('InventoryForResource')
export class InventoryResolverForResource {
  constructor(private readonly inventoryService: InventoryService) { }

  @Query('userInventoryForResource')
  async getUserInventory(
    @AuthenticatedUser() user,
    @Context() context
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub }
    return await this.inventoryService.getUserInventoryForResource(context.req.headers);
  }  
  @Roles({ roles: [SubRoles.ReadResource] })
  @ResolveField('materialsForResource')
  async getInventoryResources(@Parent() inventory: Inventory, @Context() context) {
    const { id } = inventory;
    const a = await this.inventoryService.getInventoryResources(id,  context.req.headers );   
    return a;
  }
}
@Resolver('MaterialForResource')
export class MaterialResolverForResource {
  constructor(private readonly inventoryService: InventoryService) { }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @ResolveField('typeForResource')
  async getResourceType(@Parent() material: Material,  @Context() context) {
    
    const { id } = material;
    return await this.inventoryService.getResourceType(id,  context.req.headers);
  }
 
}
@Resolver('TypeForResource')
export class TypeResolverForResource {
  constructor(private readonly inventoryService: InventoryService) { }
  
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @ResolveField('measurementUnitForResource')
  async getMeasurmentUnit(@Parent() type: Type,  @Context() context) {
    const { id } = type;
    return await this.inventoryService.getMeasurmentUnit( id,  context.req.headers );
  }
}


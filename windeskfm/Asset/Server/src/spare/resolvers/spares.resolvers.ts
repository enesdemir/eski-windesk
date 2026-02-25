import { Args, Context, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CreateSpareInput, SpareAddToWareHouseInput, UpdateSpareInput } from 'src/graphql/gql-types';
import { SpareService } from '../services/spare.service';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Spare')
export class SparesResolver {
  constructor(private readonly spareService: SpareService) {}

  @Roles({ roles: [SubRoles.CreateMaterial] })
  @Mutation('createSpare')
    async createSpare(
        @AuthenticatedUser() user,
        @Args('createSpareInput') createSpareInput: CreateSpareInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.spareService.createSpare(createSpareInput as CreateSpareInput, context.req.headers);
    }
 
    @Roles({ roles: [SubRoles.CreateMaterial] })
    @Mutation('multiCreateSpare')
    async multiCreateSpare(
        @AuthenticatedUser() user,
        @Args('createSparesInput') createSpareInput: CreateSpareInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.spareService.multicreate(createSpareInput as CreateSpareInput, context.req.headers);
    }
   
    @Roles({ roles: [SubRoles.UpdateMaterial] }) 
    @Mutation('updateSpare')
    async updateSpare(
        @AuthenticatedUser() user,
        @Args('updateSpareInput') updateSpareInput: UpdateSpareInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.spareService.updateSpare(updateSpareInput.id.toString() , updateSpareInput as UpdateSpareInput, context.req.headers);
    }  
    
    @Roles({ roles: [SubRoles.UpdateMaterial,SubRoles.UpdateWarehouse] })
    @Mutation('spareAddToWareHouse')
    async spareAddToWareHouse(
        @AuthenticatedUser() user,
        @Args('spareAddToWareHouseInput') spareAddToWareHouseInput: SpareAddToWareHouseInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.spareService.spareAddToWareHouse(spareAddToWareHouseInput.id.toString() ,
         spareAddToWareHouseInput as SpareAddToWareHouseInput, context.req.headers);
    }  
}

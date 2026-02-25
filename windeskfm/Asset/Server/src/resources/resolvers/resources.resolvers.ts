import { Args, Context, Int, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CreateSpareInput, ResourceAddToWareHouseInput, SpareAddToWareHouseInput, UpdateSpareInput } from 'src/graphql/gql-types';
import { ResourcesService } from '../services/resources.service';
import { SubRoles } from 'src/common/const/roles.enum';


@Resolver('Resource')
export class ResourcesResolver {
  constructor(private readonly resourceService: ResourcesService) {}

 
    @Roles({ roles: [SubRoles.UpdateResource,SubRoles.UpdateWarehouse] })
    @Mutation('resourceAddToWareHouse')
    async resourceAddToWareHouse(
        @AuthenticatedUser() user,                                       
        @Args('resourceAddToWareHouseInput') resourceAddToWareHouseInput: ResourceAddToWareHouseInput,
        @Context() context
    ): Promise<any> {
        context.req.headers['user'] = { id: user.sub }
        return this.resourceService.resourceAddToWareHouse(resourceAddToWareHouseInput.id.toString() ,
         resourceAddToWareHouseInput as ResourceAddToWareHouseInput, context.req.headers);
    }  
}

import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { CreateSlaInput, IdCodeArrayInput } from 'src/graphql/gql-types';

import { SubRoles } from 'src/common/const/roles.enum';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ResourcesService } from './services/resources.service';



@Resolver('Resources')
export class ResourcesResolver {
  constructor(private readonly resourcesService: ResourcesService) {}
  
  
  @Roles({ roles: [SubRoles.UpdateWorkspace] }) 
  @Mutation('addRequestTypeToWorkSpaceResources')
  async addRequestTypeToWorkSpaceResources(
      @AuthenticatedUser() user,
      @Args('idCodeArrayInput') idCodeArrayInput: IdCodeArrayInput,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.resourcesService.addRequestTypeToWorkSpaceResources(idCodeArrayInput, context.req.headers);
  }

  @Roles({ roles: [SubRoles.DeleteWorkspace] }) 
  @Mutation('deleteRequestTypeFromWorkSpaceResources')
  async deleteRequestTypeFromWorkSpaceResources(
      @AuthenticatedUser() user,
      @Args('idCodeArrayInput') idCodeArrayInput: IdCodeArrayInput,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.resourcesService.deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput, context.req.headers);
  }
}


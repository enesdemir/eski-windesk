import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { CreateSlaInput, SetDefaultLocationInput } from 'src/graphql/gql-types';
import { WorkSpaceService } from './workSpace.service';
import { SubRoles } from 'src/common/const/roles.enum';



@Resolver('WorkSpace')
export class WorkSpaceResolver {
  constructor(private readonly workSpaceService: WorkSpaceService) {}
  @Roles({ roles: [SubRoles.ReadWorkspace] }) 
  @Query('getUser')
  async getUser(
      @AuthenticatedUser() user,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.workSpaceService.getUser(context.req.headers);
  }
  
  @Roles({ roles: [SubRoles.DeleteWorkspace] }) 
  @Mutation('deleteSubSlaApproverRelations')
  async deleteSubSlaApproverRelations(
      @AuthenticatedUser() user,
      @Args('subSlaId') subSlaId: String,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.workSpaceService.deleteSubSlaApproverRelations(subSlaId, context.req.headers);
  }

  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('setDefaultLocation')
  async setDefaultLocation(
      @AuthenticatedUser() user,
      @Args('setDefaultLocationInput') setDefaultLocationInput: SetDefaultLocationInput,
      @Context() context,
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.workSpaceService.setDefaultLocation(setDefaultLocationInput, context.req.headers);
  }
}


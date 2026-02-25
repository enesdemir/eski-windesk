import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthenticatedUser } from 'nest-keycloak-connect';
import { CreateSlaInput, CreateSubSlaInput, UpdateSlaInput, UpdateSubSlaInput } from 'src/graphql/gql-types';
import { OrganizationService } from './organization.service';


@Resolver('Organization')
export class OrganizationResolver {
  constructor(private readonly organizationService: OrganizationService) {}


  @Query('getUserAssigneeTaskStates')
  async getUserAssigneeTaskStates(
      @AuthenticatedUser() user,
      @Context() context,
      @Args('taskType') taskType?: string,
      @Args('userId') userId?: string
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.organizationService.getUserAssigneeTaskStates(context.req.headers,taskType,userId);
  } 
  
  @Query('getUserGroupTaskStates')
  async getUserGroupTaskStates(
      @AuthenticatedUser() user,
      @Context() context,
      @Args('taskType') taskType?: string,
      
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.organizationService.getUserGroupTaskStates(context.req.headers,taskType);
  } 
  
}

import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { CreateSlaInput, CreateSubSlaInput, UpdateSlaInput, UpdateSubSlaInput } from 'src/graphql/gql-types';
import { SlaService } from './sla.service';
import { SubRoles } from 'src/common/const/roles.enum';


@Resolver('Sla')
export class SlaResolver {
  constructor(private readonly slaService: SlaService) {}

  @Roles({ roles: [SubRoles.CreateSLA] })
  @Mutation('createSla')
  async createSla(
      @AuthenticatedUser() user,
      @Args('createSlaInput') createSlaInput: CreateSlaInput,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.slaService.createSla(createSlaInput, context.req.headers);
  }
  @Roles({ roles: [SubRoles.UpdateSLA] })
  @Mutation('updateSla')
  async updateSla(
      @AuthenticatedUser() user,
      @Args('updateSlaInput') updateSlaInput: UpdateSlaInput,
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.slaService.updateSla(updateSlaInput, context.req.headers);
  }
  @Roles({ roles: [SubRoles.CreateSLA] })
  @Mutation('createSubSla')
  async createSubSla(
      @AuthenticatedUser() user,
      @Args('createSubSlaInput') createSubSlaInput: [CreateSubSlaInput],
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.slaService.createSubSla(createSubSlaInput, context.req.headers);
  }
  @Roles({ roles: [SubRoles.UpdateSLA] })
  @Mutation('updateSubSla')
  async updateSubSla(
      @AuthenticatedUser() user,
      @Args('updateSubSlaInput') updateSubSlaInput: [UpdateSubSlaInput],
      @Context() context
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.slaService.updateSubSla(updateSubSlaInput, context.req.headers);
  }
  @Roles({ roles: [SubRoles.ReadSLA] })
  @Query('getSubSlaApprovers')
  async getSubSlaApprovers(
      @AuthenticatedUser() user,
      @Context() context,
      @Args('subSlaId') subSlaId: String
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.slaService.getSubSlaApprovers(subSlaId,context.req.headers);
  }

    // @Query('getTasksAndStatesWhichAssignedToUserPagination')
    // async getTasksAndStatesWhichAssignedToUserPagination(
    //     @AuthenticatedUser() user,
    //     @Context() context,
    //     @Args('options')
    //     options: TaskOptionProperties,

    //     @Args('workSpaceId') workSpaceId?: string,
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     options.orderByColumn = [options.orderByColumn] as any;
    //     return this.taskService.getTasksAndStatesWhichAssignedToUserPagination(context.req.headers, options, workSpaceId);
    // }

    // @Query('getTasksAndStatesCanBeApproveByCurrentUserPagination')
    // async getTasksAndStatesCanBeApproveByCurrentUserPagination(
    //     @AuthenticatedUser() user,
    //     @Context() context,
    //     @Args('options')
    //     options: TaskOptionProperties,

    //     @Args('workSpaceId') workSpaceId?: string,
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     options.orderByColumn = [options.orderByColumn] as any;
    //     return this.taskService.getTasksAndStatesCanBeApproveByCurrentUserPagination(context.req.headers, options, workSpaceId);
    // }

    // @Query('getTasksByRequestType')
    // async getTasksByRequestType(
    //     @AuthenticatedUser() user,
    //     @Context() context,
    //     @Args('options')
    //     options: TaskOptionProperties,
    //     @Args('requestTypeId') requestTypeId: string,
    //     @Args('workSpaceId') workSpaceId?: string,
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     options.orderByColumn = [options.orderByColumn] as any;
    //     return this.taskService.getTasksByRequestType(context.req.headers, options, workSpaceId, requestTypeId);
    // }

    // @Query('getEffortsByTaskId')
    // async getEffortsByTaskId(
    //     @AuthenticatedUser() user,
    //     @Context() context,
    //     @Args('taskId') taskId: string
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     return this.taskService.getEffortsByTaskId(context.req.headers, taskId);
    // }

    // @Query('getSparesByTaskId')
    // async getSparesByTaskId(
    //     @AuthenticatedUser() user,
    //     @Context() context,
    //     @Args('taskId') taskId: String
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     return this.taskService.getSparesByTaskId(context.req.headers, taskId);
    // }

    // @Mutation('addNodeToTask')
    // async addNodeToTask(
    //     @AuthenticatedUser() user,
    //     @Args('addNodeToTaskInput') addNodeToTaskInput: AddNodeToTaskInput,
    //     @Context() context
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     return this.taskService.addNodeToTask(addNodeToTaskInput as IdentifierLabelVariableNameValueDto[], context.req.headers);
    // }

    // @Mutation('deleteNodeFromTask')
    // async deleteNodeFromTask(
    //     @AuthenticatedUser() user,
    //     @Args('deleteNodeFromTaskInput') deleteNodeFromTaskInput: [DeleteNodeFromTaskInput],
    //     @Context() context
    // ): Promise<any> {
    //     context.req.headers['user'] = { id: user.sub }
    //     return this.taskService.deleteNodeFromTask(deleteNodeFromTaskInput as [DeleteNodeFromTaskInput], context.req.headers);
    // }

}

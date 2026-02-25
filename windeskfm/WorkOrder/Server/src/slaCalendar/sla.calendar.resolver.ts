import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';

import { SlaCalendarService } from './sla.calendar.service';
import { CreateSlaCalendarInput, WorkingHoursInput } from 'src/graphql/gql-types';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('SlaCalendar')
export class SlaCalendarResolver {
  constructor(private readonly slaCalendarService: SlaCalendarService) {}
  @Roles({ roles: [SubRoles.CreateSLACalendar] }) 
  @Mutation('createSlaCalendar')
  async createSlaCalendar(
    @AuthenticatedUser() user,
    @Args('createSlaCalendarInput') createSlaCalendarInput: CreateSlaCalendarInput,
    @Context() context,
  ): Promise<any> {
    console.log('------create calendar');
    context.req.headers['user'] = { id: user.sub };
    return this.slaCalendarService.createSlaCalendar(createSlaCalendarInput, context.req.headers);
  }
  @Roles({ roles: [SubRoles.DeleteSLACalendar] })
  @Mutation('deleteSlaCalendar')
  async deleteSlaCalendar(
    @AuthenticatedUser() user,
    @Args('deleteSlaCalendarInput') deleteSlaCalendar: CreateSlaCalendarInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    return this.slaCalendarService.deleteSlaCalendar(deleteSlaCalendar, context.req.headers);
  }
  @Roles({ roles: [SubRoles.CreateSLACalendar] })
  @Mutation('updateSlaCalendar')
  async updateSlaCalendar(
    @AuthenticatedUser() user,
    @Args('updateSlaCalendar') updateSlaCalendar: CreateSlaCalendarInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    return this.slaCalendarService.updateSlaCalendar(updateSlaCalendar, context.req.headers);
  }
  @Roles({ roles: [SubRoles.CreateSLACalendar] })
  @Mutation('addWorkingHours')
  async addWorkingHours(
    @AuthenticatedUser() user,
    @Args('addWorkingHoursInput') addWorkingHoursInput: WorkingHoursInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    console.log('------ADDED WORKING HOURS');
    return this.slaCalendarService.setWorkingHours(addWorkingHoursInput, context.req.headers);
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

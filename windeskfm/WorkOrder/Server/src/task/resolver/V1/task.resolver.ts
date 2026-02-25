import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';

import {
  TaskOptionProperties,
  AddNodeToTaskInput,
  DeleteNodeFromTaskInput,
  AddNodeToSubTaskInput,
  CreateTaskInput,
  UpdateTaskInput,
} from 'src/graphql/gql-types';
import { IdentifierLabelVariableNameValueDto } from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { TaskService } from 'src/task/service/V1/task.service';
import { TaskServiceV2 } from 'src/task/service/V2/task.service';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { SubRoles } from 'src/common/const/roles.enum';
import { AuthenticatedUserRoles } from 'src/common/decorators/authenticated-user-roles.decorator';


@Resolver('Task')
export class TaskResolver {
  constructor(private readonly taskService: TaskService,
    private readonly taskOGMService: TaskOGMService,
    private readonly taskServiceV2: TaskServiceV2,
  ) {}
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getTasksAndStatesWhichAssignedToUserPagination')
  async getTasksAndStatesWhichAssignedToUserPagination(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('options')
    options: TaskOptionProperties,

    @Args('workSpaceId') workSpaceId?: string,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    options.orderByColumn = [options.orderByColumn] as any;
    return this.taskService.getTasksAndStatesWhichAssignedToUserPagination(context.req.headers, options, workSpaceId);
  }
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getTasksAndStatesCanBeApproveByCurrentUserPagination')
  async getTasksAndStatesCanBeApproveByCurrentUserPagination(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('options')
    options: TaskOptionProperties,

    @Args('workSpaceId') workSpaceId?: string,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    options.orderByColumn = [options.orderByColumn] as any;
    return this.taskService.getTasksAndStatesCanBeApproveByCurrentUserPagination(
      context.req.headers,
      options,
      workSpaceId,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getTasksByRequestType')
  async getTasksByRequestType(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('options')
    options: TaskOptionProperties,
    @Args('requestTypeId') requestTypeId: string,
    @Args('workSpaceId') workSpaceId?: string,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    options.orderByColumn = [options.orderByColumn] as any;
    return this.taskService.getTasksByRequestType(context.req.headers, options, workSpaceId, requestTypeId);
  }
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getEffortsByTaskId')
  async getEffortsByTaskId(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('taskId') taskId: string,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    return this.taskService.getEffortsByTaskId(context.req.headers, taskId);
  }
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getSparesByTaskId')
  async getSparesByTaskId(@AuthenticatedUser() user, @Context() context, @Args('taskId') taskId: String): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    return this.taskService.getSparesByTaskId(context.req.headers, taskId);
  }



  
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('deleteNodeFromTask')
  async deleteNodeFromTask(
    @AuthenticatedUser() user,
    @Args('deleteNodeFromTaskInput') deleteNodeFromTaskInput: [DeleteNodeFromTaskInput],
    @Context() context,
    @AuthenticatedUserRoles() roles,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    context.req.headers['roles'] = roles;
    return this.taskService.deleteNodeFromTask(
      deleteNodeFromTaskInput as [DeleteNodeFromTaskInput],
      context.req.headers,
    );
  }

  //V2
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('addNodeToSubTask')
  async addNodeToSubTask(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('addNodeToSubTaskInput') addNodeToSubTaskInput: AddNodeToSubTaskInput,
  ) {
    context.req.headers['user'] = { id: user.sub };
    const payload = {
      ...addNodeToSubTaskInput[0],
      identifier: addNodeToSubTaskInput[0].subTaskId,
      label: addNodeToSubTaskInput[0].subTaskLabels,
    };
    return this.taskServiceV2.addNodeToSubTask([payload], context.req.headers);
  }
  //V2
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('addNodeToTask')
  async addNodeToTask(
    @AuthenticatedUser() user,
    @Args('addNodeToTaskInput') addNodeToTaskInput: AddNodeToTaskInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    return this.taskServiceV2.addNodeToTask(
      addNodeToTaskInput as IdentifierLabelVariableNameValueDto[],
      context.req.headers,
    );
  }
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Mutation('subTaskMaterialRequest')
  async subTaskMaterialRequest(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('subTaskMaterialRequestInput') subTaskMaterialRequestInput: any,
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.taskService.create(subTaskMaterialRequestInput, context.req.headers);
  }
  
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Mutation('subTaskMaterialRequestForResource')
  async subTaskMaterialRequestForResource(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('subTaskMaterialRequestInputForResource') subTaskMaterialRequestInputForResource: any,
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.taskService.create(subTaskMaterialRequestInputForResource, context.req.headers);
  }

////////////////////////////////////////////////////////////////////// REFACTOR OGM ////////////////////////////////////////////////////////////////////////////////////////////////////////////
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Query('getSubSlaExpectedTimeDurationAndCountFlag')
  async getSubSlaExpectedTimeDurationAndCountFlag(
      @AuthenticatedUser() user,
      @Args('taskId') taskId: string,
      @Args('stateId') stateId: string,
      @Context() context,
      @Args('extendedTime') extendedTime?: string,
   
  ): Promise<any> {
      context.req.headers['user'] = { id: user.sub }
      return this.taskOGMService.getSubSlaExpectedTimeDurationAndCountFlag(context.req.headers, taskId, stateId,extendedTime);
  } 

  
@Roles({ roles: [SubRoles.CreateWorkorder] })  
@Mutation('create')  
async create(
  @AuthenticatedUser() user,
  @Args('createTaskInput') createTaskInput: CreateTaskInput,
  @Context() context
): Promise<any> {
  context.req.headers['user'] = { id: user.sub };
  let a = await this.taskOGMService.createTaskWithOGM(createTaskInput, context.req.headers);
  return a;
}
@Roles({ roles: [SubRoles.ReadWorkorder] })
@Query('getTaskTypeProperties')
async getTaskTypeProperties(
  @AuthenticatedUser() user,
  @Context() context,
  @Args('typeCode') typeCode: string,
): Promise<any> {
  context.req.headers['user'] = { id: user.sub };
  return this.taskOGMService.getTaskTypeProperties(context.req.headers, typeCode);
 }
@Roles({ roles: [SubRoles.ReadWorkorder] })
@Query('getTaskFull')
async getTaskFull(
  @AuthenticatedUser() user,
  @Context() context,
  @Args('taskId') taskId: string,
): Promise<any> {
  context.req.headers['user'] = { id: user.sub };
  return this.taskOGMService.getTaskFull(context.req.headers, taskId);
 }

 @Roles({ roles: [SubRoles.UpdateWorkorder] })  
 @Mutation('update')  
 async update(
   @AuthenticatedUser() user,
   @Args('updateTaskInput') updateTaskInput: UpdateTaskInput,
   @Context() context
 ): Promise<any> {
   context.req.headers['user'] = { id: user.sub };
   let a = await this.taskOGMService.updateTaskWithOGM(updateTaskInput, context.req.headers);
   return a;
 }

 @Roles({ roles: [SubRoles.ReadWorkorder] })
 @Query('getTasksAndStateHistories')
async getTasksAndStateHistories(
  @AuthenticatedUser() user,
  @Context() context,
  @Args('taskId') taskId: string,
): Promise<any> {
  context.req.headers['user'] = { id: user.sub };
  return this.taskOGMService.getTasksAndStateHistories(context.req.headers, taskId);
 }

}

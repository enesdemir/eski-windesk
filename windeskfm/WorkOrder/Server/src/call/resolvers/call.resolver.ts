import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';

import {
  TaskOptionProperties,
  AddNodeToTaskInput,
  DeleteNodeFromTaskInput,
  AddNodeToSubTaskInput,
  CreateTaskInput,
  UpdateTaskInput,
  CreateCallInput,
  UpdateCallInput,
} from 'src/graphql/gql-types';
import { IdentifierLabelVariableNameValueDto } from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { TaskService } from 'src/task/service/V1/task.service';
import { TaskServiceV2 } from 'src/task/service/V2/task.service';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { SubRoles } from 'src/common/const/roles.enum';
import { AuthenticatedUserRoles } from 'src/common/decorators/authenticated-user-roles.decorator';
import { CallService } from '../services/call.service';

@Resolver('Call')
export class TaskResolver {
  constructor(
    private readonly callService: CallService,
  ) {}

  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Mutation('createCall')
  async create(
    @AuthenticatedUser() user,
    @Args('createCallInput') createCallInput: CreateCallInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    let a = await this.callService.createCall(createCallInput, context.req.headers);
    return a;
  }

  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('updateCall')
  async update(
    @AuthenticatedUser() user,
    @Args('updateCallInput') updateCallInput: UpdateCallInput,
    @Context() context,
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub };
    let a = await this.callService.updateCall(updateCallInput, context.req.headers);
    return a;
  }
}

import { Args, Context, Mutation, Resolver, Info } from '@nestjs/graphql';
import { TaskTypeService } from '../services/task-type.service';
import { AuthenticatedUser } from 'nest-keycloak-connect';
import { UpdateTaskTypePropertiesInput } from 'src/graphql/gql-types';

@Resolver('TaskType')
export class TaskTypeResolver {
  constructor(private readonly taskTypeService: TaskTypeService) {}

  @Mutation('updateTaskTypeProperties')
  async updateTaskTypeProperties(
    @AuthenticatedUser() user,
    @Args('updateTaskTypeProperties') updateTaskTypeProperties: UpdateTaskTypePropertiesInput,
    @Context() context,
    @Info() info,
  ) {
    return this.taskTypeService.update(updateTaskTypeProperties);
  }
}

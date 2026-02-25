import { Args, Context, Mutation, Resolver } from "@nestjs/graphql";
import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
import { SubRoles } from "src/common/const/roles.enum";
import { CardInput, EmployeeDeletingInput, EmployeeInput, EmployeeUpdatingInput, UpdateCardInput, UserInput } from "src/graphql/gql-types";
import { EmployeeOperationsService } from "../services/employee-operations.service";

@Resolver('EmployeeOperations')
export class EmployeeOperationsResolver {
  constructor(private readonly employeeOperationsService: EmployeeOperationsService) { }

  @Roles({ roles: [SubRoles.CreateWorkorder] })  // Create Employee  olacak
  @Mutation('employeeCreate')
  async employeeCreate(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('employeeInput') employeeInput: EmployeeInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.create(employeeInput, context.req.headers);
  }

  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Mutation('employeeDelete')
  async employeeDelete(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('employeeDeletingInput') employeeDeleteInput: EmployeeDeletingInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.delete(employeeDeleteInput, context.req.headers);
  }

  @Roles({ roles: [SubRoles.CreateWorkorder] })  // Create Employee  olacak
  @Mutation('employeeUpdate')
  async employeeUpdate(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('employeeUpdatingInput') employeeUpdateInput: EmployeeUpdatingInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.update(employeeUpdateInput, context.req.headers);
  }

  @Roles({ roles: [SubRoles.CreateWorkorder] })  // update user virtual  olacak
  @Mutation('updateUserVirtual')
  async updateUserVirtual(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('userInput') userInput: UserInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.updateUserVirtual(userInput, context.req.headers);
  }

  @Roles({ roles: [SubRoles.CreateWorkorder] })  // update user virtual  olacak
  @Mutation('createUserVirtual')
  async createUserVirtual(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('pid') pid: string
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.createUserVirtual(pid, context.req.headers);
  }

  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Mutation('createCard')
  async createCard(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('cardInput') cardInput: CardInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return this.employeeOperationsService.createCard(cardInput, context.req.headers);
  }


  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Mutation('updateCard')
  async updateEmployeeIdCard(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('updateCardInput') updateCardInput: UpdateCardInput
  ) {
    context.req.headers['user'] = { id: user.sub };
    return await this.employeeOperationsService.updateCard(updateCardInput, context.req.headers);
  }
} 
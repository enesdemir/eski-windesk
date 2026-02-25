import { Args, Context, Mutation, Query, Resolver } from "@nestjs/graphql";
import { AuthenticatedUser, Roles } from "nest-keycloak-connect";
import { EmployeeInput } from "src/graphql/gql-types";
import { EmployeeOperationsService } from "../services/employee-operations.service";
import { SubRoles } from "src/common/const/roles.enum";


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

  @Query('getPid')
  async getPid(
    @AuthenticatedUser() user,
    @Context() context,
    @Args('employeeCategory') employeeCategory: string
  ): Promise<any> {
    context.req.headers['user'] = { id: user.sub }
    const pidInfos = await this.employeeOperationsService.getPid(employeeCategory, context.req.headers);
    // return pidInfos?.pid;
  }
} 



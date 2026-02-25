import { Mutation, Resolver, Context, Args, Query, Int } from '@nestjs/graphql';
import { UserService } from '../services/users.service';
import { UserInput, User, UserSessions, LoginInput, UserContainerGroupsInput, EmployeeInput } from 'src/graphql/gql-types';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver('Users')
export class UsersResolver {
  constructor(private readonly userService: UserService) {}

  @Roles({ roles: [SubRoles.ReadUser] }) 
  @Query('User')
  @NoCache()
  async getUserById(@Args('id') id: string, @Context() context): Promise<User> {
    const header = context.req.headers;
    return await this.userService.findOne(id, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] }) 
  @Query('GetUserContainerGroups')
  @NoCache()
  async getUserContainerGroups(@Args('userContainerGroupsInput') userContainerGroupsInput: UserContainerGroupsInput, @Context() context){
    const header = context.req.headers;
    return await this.userService.getUserContainerGroups(userContainerGroupsInput, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] }) 
  @Query('GetSupersetToken')
  @NoCache()
  async getSupersetToken(@Args('getSupersetTokenInput') getSupersetTokenInput: any, @Context() context) {
    const header = context.req.headers;
    return await this.userService.getSupersetToken(getSupersetTokenInput, header);
  }
  @Roles({ roles: [SubRoles.UpdateUser] }) 
  @Mutation('UpdateUserDetails')
  async updateUserDetails(
    @Args('userId') id: string,
    @Args('updateUserInput') updateUserInput: UserInput,
    @Context() context,
  ): Promise<User> {
    const header = context.req.headers;
    header['userId'] = context.req?.user?.sub;

    return this.userService.gqlUpdateUser(id, updateUserInput, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Query('UserSessions')
  async getUserSessions(@Args('uid') uid: string, @Context() context): Promise<UserSessions> {
    const header = context.req.headers;

    return this.userService.getUserSessions(uid, header);
  }
  
  @Roles({ roles: [SubRoles.DeleteUser] }) 
  @Mutation('DeleteUserSession')
  async deleteUserSession(@Args('sessionId') sessionId, @Context() context): Promise<UserSessions> {
    const header = context.req.headers;

    return this.userService.deleteUserSession(sessionId, header);
  }
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Mutation('ImpersonateUser')
  async impersonateUser(@Args('id') id, @Context() context) {
    const header = context.req.headers;

    return this.userService.impersonateUser(id, header);
  }
  
  @Roles({ roles: [SubRoles.CreateUser] }) 
  @Mutation('AddUser')
  async createUser(@Args('addUserInput') addUserInput: UserInput, @Context() context) {
    const header = context.req.headers;
    header['userId'] = context.req?.user?.sub;
    
    return this.userService.gqlCreateUser(addUserInput, header);
  }

  @Mutation('Login')
  @Unprotected()
  async login(@Args('loginInput') loginInput: LoginInput, @Context() context) {
    const header = context.req.headers;

    return this.userService.gqlLogin(loginInput, header);
  }

  @Roles({ roles: [SubRoles.CreateUser] }) 
  @Mutation('AddEmployeeVirtual')
  async createEmployeVirtual(@Args('addEmployeeInput') addEmployeeInput: EmployeeInput, @Context() context) {
    const header = context.req.headers;

    return this.userService.gqlCreateEmployeeVirtual(addEmployeeInput, header);
  }

}

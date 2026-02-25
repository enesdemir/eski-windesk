import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags
} from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';

import { FileInterceptor } from '@nestjs/platform-express';
import { NoCache } from '@signumtte/ifmcommon';
import { ClassificationService } from 'src/classification/classification.service';
import { CompositeRoles, SubRoles } from 'src/common/const/roles.enum';
import { PaginationParams, SearchParams, SearchParamsv2 } from 'src/common/dto/pagination.query';
import { BufferedFile } from 'src/common/interface/file.model';
import { MetricService } from 'src/metrics/metric.service';
import { CustomRoleUpdateDto, GetRolesDto } from '../dto/check-user-role.dto';
import { CreateGroupDto, GroupGetDto } from '../dto/create-group.dto';
import { AutoRefreshTokenDto, CreateUserDto, LoginDto, LoginMobileDto, UserGetDto } from '../dto/create-user.dto';
import { PaginationParamsForNotification } from '../dto/delete-notification.dto';
import {
  SendForgetPasswordWithUsernameQueryDto,
  SendForgetPasswordWithUsernameResponseDto,
} from '../dto/forget-password.dto';
import { RolesForGroupsDto, RolesForUsersDto } from '../dto/roles-for-groups.dto';
import { PasswordUpdateDto, UpdateUserDto } from '../dto/update-user.dto';
import { UserDto, UserDtoWithEmail, UserQueryDto } from '../dto/user-dto';
import { UserService } from '../services/users.service';

/**
 * User Contoller
 */
@ApiTags('User')
@ApiBearerAuth('JWT-auth')
@Controller('user')
// @UseInterceptors(CustomRoleInterceptor)
//@ApiBearerAuth('JWT-auth')
export class UserController {
  constructor(
    private readonly classificationService: ClassificationService,
    private readonly userService: UserService,
    private readonly metricService: MetricService
  ) { }

  /**
   * Get All Users with pagination
   */

  @ApiOperation({
    summary: 'Gets all Users with pagination',
    description: 'If you want to get all User in your organization use this route. It takes no path or query params',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/')
  @NoCache()
  @HttpCode(200)
  // @RoleChecking({key:UserRoles.USER_VIEW})
  async findUsersByRealm(@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.findUsersByRealm(neo4jQuery, header);
  }


  @ApiResponse({
    status: 200,
    description: 'The list of user request types by workspace id',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          requestTypeReferenceId: { type: 'string' },
          requestTypeReferenceCode: { type: 'string' },
        },
      },
    },
  })
  @ApiBadRequestResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  // @Roles({ roles: [SubRoles.ReadUser] })
  @Get('user-request-types-by-workspace-id')
  async getUserRequestTypesByWorkspaceId(@Headers() header, @AuthenticatedUser() user) {
    header['user'] = { id: user.sub };
    return await this.classificationService.getUserLeafRequestTypes(header);
  }

  @ApiResponse({
    status: 200,
    description: 'The list of top level issue request types',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          requestTypeReferenceId: { type: 'string' },
          requestTypeReferenceCode: { type: 'string' },
        },
      },
    },
  })
  @Get('top-level-issue-request-types')
  async getTopLevelIssueRequestTypes(@Headers() header, @AuthenticatedUser() user) {
    header['user'] = { id: user.sub };
    return await this.classificationService.getUserTopLevelRequestTypes(header);
  }


  @ApiOperation({
    summary: 'Gets User with id ',
    description:
      'If you want to get specific User in your organization use this route. It takes  query params which is  id',
  })

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups')
  @NoCache()
  getGroups(@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.findGroups(neo4jQuery, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles')
  @NoCache()
  getRoles(@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.findRoles(neo4jQuery, header);
  }

  @Get('/search')
  @Unprotected()
  @NoCache()
  getUsersWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    return this.userService.getUsersWithSearchString(searchParams, neo4jQuery, header);
  }
  // @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/findWithSearchStringByColumn')
  @Unprotected()
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParamsv2,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.userService.findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType);
  }
  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/:userId')
  @NoCache()
  // @RoleChecking({key:UserRoles.USER_VIEW})
  getById(@Param('userId') id: string, @Headers('') header) {
    return this.userService.findOne(id, header);
  }
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/search')
  //@Unprotected()
  @NoCache()
  getGroupsWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    return this.userService.getGroupsWithSearchString(searchParams, neo4jQuery, header);
  }
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/search')
  //@Unprotected()
  @NoCache()
  getRolesWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    return this.userService.getRolesWithSearchString(searchParams, neo4jQuery, header);
  }

  /**
   * Get User by userid
   */

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/:roleName')
  @NoCache()
  getRolesBySearchString(@Param('roleName') roleName: string, @Headers('') header) {
    return this.userService.getRolesByName(roleName, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/:groupId')
  @NoCache()
  getGroupById(@Param('groupId') id: string, @Headers('') header) {
    return this.userService.findOneGroupdById(id, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/userService/groups/byReferenceId/:referenceId')
  @NoCache()
  getGroupByReferenceId(@Param('referenceId') id: string, @Headers('') header) {
    return this.userService.getGroupByReferenceId(id, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/:roleId')
  @NoCache()
  getRolesById(@Param('roleId') roleId: string, @Headers('') header) {
    return this.userService.findOneRoleById(roleId, header);
  }

  /**
   * Get Groups user by groupid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/:groupId/members')
  @NoCache()
  getGroupsMember(@Param('groupId') groupId: string, @Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.getGroupsMember(groupId, neo4jQuery, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/users/:userId/groups/:groupId')
  UserGroup(@Param('userId') user_id: string, @Param('groupId') group_id: string, @Headers('') header) {
    return this.userService.updateUserGroup(user_id, group_id, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/users/:userId/groups/:groupId')
  deleteUserFromGroup(@Param('userId') user_id: string, @Param('groupId') group_id: string, @Headers('') header) {
    return this.userService.deleteUserGroup(user_id, group_id, header);
  }

  /**
   * Create User
   */
  @ApiBody({
    type: CreateUserDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.CreateUser] })
  @Post('')
  create(@Body() createUserDto: CreateUserDto, @Headers('') header) {
    return this.userService.create(createUserDto, header);
  }
  /**
   * Create User
   */
  @ApiBody({
    type: CreateUserDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.CreateUser] })
  @Post('/createUser')
  createUser(@Body() addUserInput: any, @Headers('') header) {
    return this.userService.gqlCreateUser(addUserInput, header);
  }

  @ApiBody({
    type: UserQueryDto,
    description: 'get users by ref ids',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('getUsersByReferenceIds')
  async getUsersByReferenceIds(@Headers('') header, @Body() referenceIds: UserQueryDto) {
    return this.userService.getUsersByReferenceIds(header, referenceIds);
  }

  @ApiBody({
    type: LoginDto,
    description: 'Store User structure',
  })
  @Post('login')
  @Unprotected()
  login(@Req() req, @Body() loginDto: LoginDto, @Headers('') header) {
    this.metricService.recordRequest(req.originalUrl);
    return this.userService.login(loginDto, header);
  }

  @ApiBody({
    type: LoginMobileDto,
    description: 'Store User structure',
  })
  @Post('loginMobile')
  @Unprotected()
  loginMobile(@Body() loginDto: LoginMobileDto, @Headers('') header) {
    return this.userService.loginMobile(loginDto, header);
  }

  @Post('logout')
  logout(@AuthenticatedUser() user, @Query('isMobile') isMobile = false, @Headers('') header) {
    header['user'] = { id: user.sub };
    return this.userService.logout(isMobile, header);
  }

  @Post('checkAccessToken')
  @Unprotected()
  checkAccessToken(@Headers('') header) {
    return this.userService.checkAccessToken(header);
  }

  @ApiBody({
    type: AutoRefreshTokenDto,
    description: 'Auto Refresh Token',
  })
  @Post('autoRefreshToken')
  @Unprotected()
  autoRefreshToken(@Body() autoRefreshTokenDto: AutoRefreshTokenDto, @Headers('') header) {
    return this.userService.autoRefreshToken(autoRefreshTokenDto, header);
  }

  @ApiBody({
    type: CreateGroupDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.CreateUser] })
  @Post('/groups/')
  createGroup(@Body() createGroupDto: CreateGroupDto, @Headers('') header) {
    return this.userService.createGroup(createGroupDto, header);
  }

  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/groups/:groupId/roles')
  AddRolesToGroups(
    @Param('groupId') group_id: string,
    @Body() rolesForGroupsDto: RolesForGroupsDto,
    @Headers('') header,
  ) {
    return this.userService.addRolesToGroup(group_id, rolesForGroupsDto, header);
  }

  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Delete('/groups/:groupId/roles')
  deleteRolesFromGroups(
    @Param('groupId') group_id: string,
    @Body() rolesForGroupsDto: RolesForGroupsDto,
    @Headers('') header,
  ) {
    return this.userService.deleteRolesFromGroups(group_id, rolesForGroupsDto, header);
  }
  /**
   * Update User with userId
   */
  @ApiBody({
    type: UpdateUserDto,
    description: 'update  User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/:userId')
  updateUser(@Param('userId') id: string, @Body() updateUserDto: UpdateUserDto, @Headers('') header) {
    return this.userService.updateUser(id, updateUserDto, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/:groupId')
  deleteGroupById(@Param('groupId') id: string, @Headers('') header) {
    return this.userService.removeGroupById(id, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/groups/:groupId')
  @ApiBody({
    type: CreateGroupDto,
    description: 'update  User structure',
  })
  updateGroupById(@Param('groupId') id: string, @Body() groupDto: CreateGroupDto, @Headers('') header) {
    return this.userService.updateGroupById(id, groupDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post(':userId/roles')
  @ApiBody({
    type: RolesForGroupsDto,
    description: 'add roles to an user',
  })
  addRolesToUser(@Param('userId') userId: string, @Body() userRoles: RolesForGroupsDto, @Headers() header) {
    return this.userService.addRolesToUser(userId, userRoles, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put(':userId/roles')
  @ApiBody({
    type: RolesForGroupsDto,
    description: 'update roles of an user',
  })
  updateRolesOfUser(@Param('userId') userId: string, @Body() userRoles: RolesForGroupsDto, @Headers() header) {
    return this.userService.updateRolesOfUser(userId, userRoles, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/roles/addRolesToUsers/by/data')
  @ApiBody({
    type: RolesForUsersDto,
    description: 'add roles to users',
  })
  addRolesToUsers(@Body() rolesForUsersDto: RolesForUsersDto, @Headers() header) {
    return this.userService.addRolesToUsers(rolesForUsersDto, header);
  }
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/getRolesOfUser/:userId')
  getRolesofUser(@Param('userId') userId: string, @Headers() header) {
    return this.userService.getRolesofUser(userId, header);
  }
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/getRolesOfGroup/:groupId')
  getRolesofGroup(@Param('groupId') groupId: string, @Headers() header) {
    return this.userService.getRolesOfGroup(groupId, header);
  }
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/users/password/:userId')
  @ApiBody({
    type: PasswordUpdateDto,
    description: 'update  User structure',
  })
  updateUserById(
    @Headers() header,
    @Param('userId') userId: string,
    @Body() data: PasswordUpdateDto,
    @AuthenticatedUser() _user,
  ) {
    return this.userService.updateUserPassword(userId, data, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/users/addPicture/:userId')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  addPictureToUser(@Param('userId') userId: string, @UploadedFile('file') file: BufferedFile, @Headers() header) {
    return this.userService.addPictureToUser(userId, file, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/users/updatePicture/:userId')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  updatePictureOfUser(@Param('userId') userId: string, @UploadedFile('file') file: BufferedFile, @Headers() header) {
    return this.userService.updatePictureOfUser(userId, file, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Delete('/users/deletePicture/:userId')
  deletePictureOfUser(@Param('userId') userId: string, @Headers() header) {
    return this.userService.deletePictureOfUser(userId, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/groups/multipleGet')
  @ApiBody({
    type: GroupGetDto,
    description: 'get groups',
  })
  getMultipleGroup(@Body() data: GroupGetDto, @Headers() header) {
    return this.userService.getMultipleGroup(data, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/users/multipleGet')
  @ApiBody({
    type: UserGetDto,
    description: 'get users',
  })
  getMultipleUser(@Body() data: UserGetDto, @Headers() header) {
    return this.userService.getMultipleUser(data, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/onlineUsersFromNovu')
  @NoCache()
  getActiveUsers(@Query('page') page: string, @Query('limit') limit: string) {
    return this.userService.getActiveUsers(page, limit);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/unseenNotificationsCount/:id')
  @NoCache()
  getUnseenNotificationUsers(@Param('id') id: string) {
    return this.userService.getUnseenNotificationUsers(id);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Delete('/users/deleteNotificationsOfUser/:id')
  // @ApiBody({
  //   type:NotificationDeleteDto,
  //   description:"get notification id"
  // })
  deleteNotificationsOfUser(@Param('id') id: string) {
    return this.userService.deleteNotificationsOfUser(id);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/getNotificationsOfUser')
  getNotificationsOfUser(@Query() query: PaginationParamsForNotification) {
    return this.userService.getNotificationsOfUser(query);
  }

  @Post('users/sendNotificationsToUser')
  @ApiBody({ type: UserDto })
  sendMessageToUser(@Body() data: UserDto) {
    return this.userService.sendMessageToUser(data);
  }

  @Post('users/sendNotificationsToUserWithEmail')
  @ApiBody({ type: UserDtoWithEmail })
  sendMessageToUserWithEmail(@Body() data: UserDtoWithEmail) {
    return this.userService.sendMessageToUserWithEmail(data);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/checkUserRolesForTask')
  @ApiBody({
    type: CustomRoleUpdateDto,
    description: 'get users',
  })
  checkUserRolesForTask(@Body() data: CustomRoleUpdateDto, @Headers() header) {
    return this.userService.checkUserRolesForTask(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/addCustomRolesToUser')
  @ApiBody({
    type: CustomRoleUpdateDto,
    description: 'add custom roles to user',
  })
  addCustomRolesToUser(@Body() data: CustomRoleUpdateDto, @Headers() header) {
    return this.userService.addCustomRolesToUser(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Delete('/deleteCustomRolesFromUser')
  @ApiBody({
    type: CustomRoleUpdateDto,
    description: 'delete custom roles to user',
  })
  deleteCustomRolesFromUser(@Body() data: CustomRoleUpdateDto, @Headers() header) {
    return this.userService.deleteCustomRolesFromUser(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/users/customRoles/update')
  @ApiBody({
    type: CustomRoleUpdateDto,
    description: 'update custom roles',
  })
  updateCustomRolesFromUser(@Body() data: CustomRoleUpdateDto, @Headers() header) {
    return this.userService.updateCustomRolesFromUser(data, header);
  }


  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/roles/getCustomRolesOfUser')
  @ApiBody({
    type: GetRolesDto,
    description: 'update custom roles',
  })
  getUserRolesForTask(@Body() data: GetRolesDto, @Headers() header) {
    return this.userService.getUserRolesForTask(data, header);
  }

  /**
   * Get All Users with pagination
   */
  @ApiOperation({
    summary: 'Gets all Users with pagination',
    description: 'If you want to get all User in your organization use this route. It takes no path or query params',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/get/v2')
  @NoCache()
  @HttpCode(200)
  async findUsersByRealmV2(@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.findUsersByRealmV2(neo4jQuery, header);
  }

  @Post('/forgotPassword/:email')
  @Unprotected()
  resetPasswordEmail(@Param('email') email: string, @Headers() header) {
    return this.userService.resetPasswordEmail(email, header);
  }

  @ApiOperation({ description: 'Send forget password link to user by username' })
  @ApiOkResponse({ type: SendForgetPasswordWithUsernameResponseDto })
  @HttpCode(HttpStatus.OK)
  @Post('/forget-password')
  @Unprotected()
  sendForgetPasswordUsernameHandler(
    @Headers() header: any,
    @Query() query: SendForgetPasswordWithUsernameQueryDto,
  ): Promise<SendForgetPasswordWithUsernameResponseDto> {
    return this.userService.sendForgetPasswordUsername(query);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/get/user/detail')
  @ApiBody({
    description: 'get user detail custom roles',
  })
  getUserByProperties(@Body() data: any, @Headers() header) {
    return this.userService.getUserByProperties(data, header);
  }

  @Roles({ roles: [CompositeRoles.EndUser] })
  @Get('/getRoles/ofUser/v2/:userId')
  getRolesOfUserV2(@Param('userId') userId: string, @Headers() header) {
    return this.userService.getRolesOfUserV2(userId, header);
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/get/system/users')
  getSystemUsers(@Headers() header) {
    return this.userService.getSystemUsers(header);
  }



  @Roles({ roles: ["batch_script_run"] })
  @Get('/control/And/Give/Request/Type/To/Users')
  controlAndGiveRequestTypeToUsers(@Headers() header) {
    return this.userService.controlAndGiveRequestTypeToUsers(header);
  }
  //   @Roles({ roles: [SubRoles.UpdateUser] })
  //   @Post('/set/all/request/types/to/end/users')
  //    // ŞU AN KULLANILMIYOR AMA İLERİDE GEREKEBİLİRSE KALDIRMAYIN.  (Bir rol tipindeki kullanıcıların tüm workspace ve request type lara erişimi  gerekirse düzenlenebilir.)
  //   setWorkSpaceAndAllRequestTypesToUsers(@Headers() header) {
  //     return this.userService.setWorkSpaceAndAllRequestTypesToUsers(header);
  //   }



  @Roles({ roles: ["batch_script_run"] })
  @Get('/connect/users/to/own/composite/roles/in/keycloak')
  connectUsersNodeToUsersOwnCompositeRolesWithCompositeRolesRelation(@Headers() header) {
    return this.userService.connectUsersNodeToUsersOwnCompositeRolesWithCompositeRolesRelation(header);
  }
}



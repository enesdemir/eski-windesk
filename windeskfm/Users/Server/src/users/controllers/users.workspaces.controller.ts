import { Body, Controller, Delete, Get, Param, Post, Headers, Query, Put, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, GroupGetDto, UpdateGroupDto } from '../dto/create-group.dto';
import { UserWorkSpaceService } from '../services/users.workspace.service';
import { UpdateUserGroupDto, UserIdDto } from '../dto/create-user.dto';
import { SubRoles } from 'src/common/const/roles.enum';
import { GroupAdminGuard } from 'src/common/quards/usergroup.admin.guard';

/**
 * User Contoller
 */
@ApiTags('User')
@ApiBearerAuth('JWT-auth')
@Controller('user/workspace')
export class UserWorkSpaceController {
  constructor(private readonly userService: UserWorkSpaceService) {}

  @ApiOperation({
    summary: 'Gets User with id ',
    description:
      'If you want to get specific User in your organization use this route. It takes  query params which is  id',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/getRolesFromKeycloak')
  //@Unprotected()
   
  @NoCache()
  getWorkOrderRoles(@Headers() header, @Query() neo4jQuery: PaginationParams) {
    return this.userService.getWorkOrderRoles(neo4jQuery, header);
  }

  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/getWorkspaceGroups')
  @NoCache()
   
  getWorkOrderGroups(@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    console.log("hereeeeeee");
    
    return this.userService.getWorkOrderGroups(neo4jQuery, header);
  }


  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/getWorkspaceGroups/:workSpaceId')
  @NoCache()
   
  getWorkSpaceGroupsByWorkSpaceId(@Param('workSpaceId') workSpaceId: string,@Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.getWorkSpaceGroupsByWorkSpaceId(workSpaceId,neo4jQuery, header);
  }
   
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/getWorkSpaceUsers/:workSpaceId')
  @NoCache()
   
  getUsersFromWorkspace(@Param('workSpaceId') workSpaceId: string,@Query() neo4jQuery: PaginationParams,@Headers() header){
    return this.userService.getUsersFromWorkspace(workSpaceId,neo4jQuery,header);
  }
  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/getWorkspaceGroup/:groupId')
  @NoCache()
   
  getGroupById(@Param('groupId') id: string, @Headers('') header) {
    return this.userService.findOneGroupdById(id, header);
  }

  /**
   * Get Groups user by groupid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/getWorkspaceGroupUsers/:groupId/members')
  @NoCache()
   
  getGroupsMember(@Param('groupId') groupId: string, @Query() neo4jQuery: PaginationParams, @Headers('') header) {
    return this.userService.getGroupsMember(groupId, neo4jQuery, header);
  }
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/getRoleFromKeycloak/:roleId')
  @NoCache()
   
  getRolesById(@Param('roleId') roleId: string, @Headers('') header) {
    return this.userService.findOneRoleById(roleId, header);
  }

  
  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/users/addUserToWorkspaceGroup/groups/:groupId')
  @ApiBody({
    type: UpdateUserGroupDto,
    description: 'Store User structure',
  })
   
  addUsersToGroup(@Param('groupId') group_id: string, @Body('') updateUserGroupDto: UpdateUserGroupDto, @Headers('') header) {
    return this.userService.addUsersToGroup(updateUserGroupDto, group_id, header);
  }



  @ApiBody({
    type: CreateGroupDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/groups/addWorkspaceGroup/:workSpaceId')
   
  createWorkOrderGroup(@Body() createGroupDto: CreateGroupDto,@Param('workSpaceId') workSpaceId:string, @Headers('') header) {
    return this.userService.createWorkOrderGroup(createGroupDto,workSpaceId, header);
  }
  
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/users/addUserToWorkSpace/:workSpaceId')
  @ApiBody({
    type: UserIdDto,
    description: 'update  User structure',
  })
   
  addUserToWorkSpace(@Param('workSpaceId') workSpaceId: string, @Body() userIdDto: UserIdDto, @Headers() header){
    return this.userService.addUserToWorkSpace(workSpaceId, userIdDto, header);
  }
  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/users/removeUsersFromWorkspaceGroup/groups/:groupId')
  @ApiBody({
    type: UpdateUserGroupDto,
    description: 'Store User structure',
  })
   
  deleteUserFromGroup(
    @Body('') updateUserGroupDto: UpdateUserGroupDto,
    @Param('groupId') group_id: string,
    @Headers('') header,
  ) {
    return this.userService.deleteUserFromGroup(updateUserGroupDto, group_id, header);
  }




  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/removeRolesFromWorkspaceGroup/:groupId/roles')
   
  deleteRolesFromGroups(
    @Param('groupId') group_id: string,
    @Body() rolesForGroupsDto: RolesForGroupsDto,
    @Headers('') header,
  ) {
    return this.userService.deleteRolesFromGroups(group_id, rolesForGroupsDto, header);
  }
  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/removeWorkspaceGroup/:groupId')
   
  deleteGroupById(@Param('groupId') id: string, @Headers('') header) {
    return this.userService.removeGroupById(id, header);
  }
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/users/removeUserFromWorkSpace/:workSpaceId')
  @ApiBody({
    type: UserIdDto,
    description: 'update  User structure',
  })
   
  removeUserFromWorkSpace(@Param('workSpaceId') workSpaceId: string, @Body() userIdDto: UserIdDto, @Headers() header){
    return this.userService.removeUserFromWorkSpace(workSpaceId, userIdDto, header);
  }

  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Post('/groups/addRolesToWorkspaceGroup/:groupId/roles')
   
  AddRolesToGroups(
    @Param('groupId') group_id: string,
    @Body() rolesForGroupsDto: RolesForGroupsDto,
    @Headers('') header,
  ) {
    return this.userService.addRolesToGroup(group_id, rolesForGroupsDto, header);
  }
  /**
   * Get User by userid
   */
  //@Roles({ roles: [SubRoles.DeleteUser] })
  @UseGuards(GroupAdminGuard)
  @Put('/groups/updateWorkspaceGroup/:groupId')
  @ApiBody({
    type: UpdateGroupDto,
    description: 'update  User structure',
  })
   
  updateGroupById(@AuthenticatedUser() user, @Param('groupId') id: string, @Body() groupDto: UpdateGroupDto, @Headers() header,  @Req() request) {
    header.customRoleType = request.customRoleType;
    header['user']={id:user.sub}
    return this.userService.updateGroupById(id, groupDto, header);
  }




  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/groups/multipleGet')
   
  @ApiBody({
    type:GroupGetDto,
    description:"get groups"
  })
  getMultipleGroup(@Body() data:GroupGetDto, @Headers() header){

    return this.userService.getMultipleGroup(data,header);
  }


}



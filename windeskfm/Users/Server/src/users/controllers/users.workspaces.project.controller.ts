import { Body, Controller, Delete, Get, Param, Post, Headers, Query, Put, Header } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import {  UserIdDto } from '../dto/create-user.dto';
import { UserWorkSpaceProjectService } from '../services/users.workspace.project.service';
import { SubRoles } from 'src/common/const/roles.enum';

/**
 * User Contoller
 */
@ApiTags('User')
@ApiBearerAuth('JWT-auth')
@Controller('user/project')
export class UserWorkSpaceProjectController {
  constructor(private readonly userService: UserWorkSpaceProjectService) {}


  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/getProjectGroups/:workSpaceId/:projectId')
  @NoCache()
   
  getProjectGroups(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Query() neo4jQuery: PaginationParams,@Headers() header) {
    return this.userService.getProjectGroups(workSpaceId,projectId,neo4jQuery,header);
  }

   /**
   * Get User by userid
   */
   @Roles({ roles: [SubRoles.ReadUser] })
   @Get('/groups/getProjectGroup/:groupId')
   @NoCache()
    
   getGroupById(@Param('groupId') groupId: string, @Headers('') header) {
     return this.userService.findOneGroupById(groupId, header);
   }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/getProjectUsers/:workSpaceId/:projectId')
  @NoCache()
   
  getUsersOfProject(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Query() neo4jQuery: PaginationParams,@Headers() header) {
    return this.userService.getUsersOfProject(workSpaceId,projectId,neo4jQuery,header)
  }

  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/users/getUsersOfProjectGroup/:workSpaceId/:projectId/:groupId')
  @NoCache()
   
  getUsersOfProjectGroup(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Param('groupId') groupId:string,@Headers() header) {
    return this.userService.getUsersOfProjectGroup(workSpaceId,projectId,groupId,header)
  }


  @Roles({ roles: [SubRoles.CreateUser] })
  @Post('/groups/addProjectGroup/:workSpaceId/:projectId')
   
  createProjectGroup(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Body() createGroupDto: CreateGroupDto,@Headers() header: any){
    return this.userService.createProjectGroup(createGroupDto,workSpaceId,projectId,header)
  }

  @Roles({ roles: [SubRoles.DeleteUser] }) 
  @Delete('/groups/removeProjectGroup/:workSpaceId/:projectId/:groupId')
   
  removeGroupById(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Param('groupId') groupId: string,@Headers() header: any){
    return this.userService.removeGroupById(groupId,workSpaceId,projectId,header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/groups/updateProjectGroup/:groupId')
   
  @ApiBody({
    type: UpdateGroupDto,
    description: 'Store User structure',
  })
  updateGroupById(@Param('groupId') groupId:string,@Body() groupDto: UpdateGroupDto,@Headers() header: any){
    return this.userService.updateGroupById(groupId,groupDto,header);
  }
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/groups/addUserToProjectGroup/:workSpaceId/:projectId/:groupId') 
   
  @ApiBody({
    type: UserIdDto
  })
  addUserToProjectGroup(@Param('workSpaceId') workSpaceId:string,@Param('projectId') projectId:string,@Param('groupId') groupId: string,@Body() userArray:UserIdDto,@Headers() header: any){
    return this.userService.addUserToProjectGroup(groupId,projectId,workSpaceId,userArray,header);
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/groups/addRolesToProjectGroup/:groupId')
   
  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  addRolesToGroup(@Param('groupId') groupId: string, @Body() groupDto: RolesForGroupsDto,@Headers() header: any){
    return this.userService.addRolesToGroup(groupId, groupDto, header);
  }

  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/users/removeUsersFromProject/:workSpaceId/:projectId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'delete users from folder',
  })
  removeUsersFromProject(@Param('workSpaceId') workSpaceId: string,@Param('projectId') projectId: string, @Body() userArray:UserIdDto,@Headers() header: any){
    return this.userService.removeUsersFromProject(projectId,workSpaceId,userArray,header);
  }


  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/users/addUsersToProject/:workSpaceId/:projectId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'User Id array',
  })
  addUsersToProject(@Param('workSpaceId') workSpaceId: string,@Param('projectId') projectId: string, @Body() userIdDto: UserIdDto,@Headers() header: any){
    return this.userService.addUsersToProject(projectId,workSpaceId, userIdDto, header);
  }
 
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/removeUsersFromProjectGroup/:workSpaceId/:projectId/:groupId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'User Id array',
  })
  removeUsersFromProjectGroup(@Param('workSpaceId') workSpaceId: string,@Param('projectId') projectId: string,@Param('groupId') groupId:string,@Body() userArray: UserIdDto,@Headers() header: any){
    return this.userService.removeUsersFromProjectGroup(groupId,projectId,workSpaceId,userArray,header);
  }
}

import { Body, Controller, Delete, Get, Param, Post, Headers, Query, Put, Header } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import { UpdateUserGroupDto, UserIdDto } from '../dto/create-user.dto';

import { UserWorkSpaceFolderService } from '../services/users.workspace.folder.service';
import { SubRoles } from 'src/common/const/roles.enum';

/**
 * User Contoller
 */
@ApiTags('User')
@ApiBearerAuth('JWT-auth')
@Controller('user/folder')
export class UserWorkSpaceFolderController {
  constructor(private readonly userService: UserWorkSpaceFolderService) {}


  @Roles({ roles: [SubRoles.ReadUser] }) 
  @Get('/groups/getFolderGroups/:workSpaceId/:folderId')
  @NoCache()
   
  getProjectGroups(@Param('workSpaceId') workSpaceId:string,@Param('folderId') folderId:string,@Query() neo4jQuery: PaginationParams,@Headers() header) {
    return this.userService.getFolderGroups(workSpaceId,folderId,neo4jQuery,header);
  }

   /**
   * Get User by userid
   */
   @Roles({ roles: [SubRoles.ReadUser] }) 
   @Get('/groups/getFolderGroup/:groupId')
   @NoCache()
    
   getGroupById(@Param('groupId') groupId: string, @Headers('') header) {
     return this.userService.findOneGroupdById(groupId, header);
   }


   @Roles({ roles: [SubRoles.ReadUser] })  
  @Get('/users/getFolderUsers/:workSpaceId/:folderId')
  @NoCache()
   
  getUsersOfFolder(@Param('workSpaceId') workSpaceId: string, @Param('folderId') folderId: string, @Query() neo4jQuery: PaginationParams,@Headers() header) {
    return this.userService.getUsersOfFolder(workSpaceId,folderId,neo4jQuery,header)
  }
  
  @Roles({ roles: [SubRoles.ReadUser] }) 
  @Get('/users/getUsersOfFolderGroup/:workSpaceId/:folderId/:groupId')
  @NoCache()
   
  getUsersOfFolderGroup(@Param('workSpaceId') workSpaceId:string,@Param('folderId') folderId:string,@Param('groupId') groupId:string,@Headers() header) {
    return this.userService.getUsersOfFolderGroup(workSpaceId,folderId,groupId,header)
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/groups/addFolderGroup/:workSpaceId/:folderId')
   
  createProjectGroup(@Param('workSpaceId') workSpaceId:string,@Param('folderId') folderId:string,@Body() createGroupDto: CreateGroupDto,@Headers() header: any){
    return this.userService.createFolderGroup(createGroupDto,workSpaceId,folderId,header)
  }

  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/groups/addUserToFolderGroup/:workSpaceId/:folderId/:groupId') 
   
  @ApiBody({
    type: UserIdDto
  })
  addUserToProjectGroup(@Param('workSpaceId') workSpaceId:string,@Param('folderId') folderId:string,@Param('groupId') groupId: string,@Body() userArray:UserIdDto,@Headers() header: any){
    return this.userService.addUserToFolderGroup(groupId,folderId,workSpaceId,userArray,header);
  }



  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/users/addUsersToFolder/:workSpaceId/:folderId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'User Id array',
  })
  addUsersToProject(@Param('workSpaceId') workSpaceId: string,@Param('folderId') folderId: string, @Body() userIdDto: UserIdDto,@Headers() header: any){
    return this.userService.addUsersToFolder(folderId,workSpaceId, userIdDto, header);
  }
  
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/groups/addRolesToFolderGroup/:groupId')
   
  @ApiBody({
    type: RolesForGroupsDto,
    description: 'Store User structure',
  })
  addRolesToGroup(@Param('groupId') groupId: string, @Body() groupDto: RolesForGroupsDto,@Headers() header: any){
    return this.userService.addRolesToGroup(groupId, groupDto, header);
  }
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Put('/groups/updateFolderGroup/:groupId')
   
  @ApiBody({
    type: UpdateGroupDto,
    description: 'Store User structure',
  })
  updateGroupById(@Param('groupId') groupId:string,@Body() groupDto: UpdateGroupDto,@Headers() header: any){
    return this.userService.updateGroupById(groupId,groupDto,header);
  }
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/removeUsersFromFolderGroup/:workSpaceId/:folderId/:groupId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'User Id array',
  })
  removeUsersFromFolderGroup(@Param('workSpaceId') workSpaceId: string,@Param('folderId') folderId: string,@Param('groupId') groupId:string,@Body() userArray: UserIdDto,@Headers() header: any){
    return this.userService.removeUsersFromFolderGroup(groupId,folderId,workSpaceId,userArray,header);
  }
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/users/removeUsersFromFolder/:workSpaceId/:folderId')
   
  @ApiBody({
    type: UserIdDto,
    description: 'delete users from project',
  })
  removeUsersFromProject(@Param('workSpaceId') workSpaceId: string,@Param('folderId') folderId: string, @Body() userArray:UserIdDto,@Headers() header: any){
    return this.userService.removeUsersFromFolder(folderId,workSpaceId,userArray,header);
  }
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Delete('/groups/removeFolderGroup/:workSpaceId/:folderId/:groupId')
   
  removeGroupById(@Param('workSpaceId') workSpaceId:string,@Param('folderId') folderId:string,@Param('groupId') groupId: string,@Headers() header: any){
    return this.userService.removeGroupById(groupId,workSpaceId,folderId,header);
  }



}

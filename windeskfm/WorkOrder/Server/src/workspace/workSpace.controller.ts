import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Headers,
  Query,
  Put,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Roles, Unprotected } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';

import { WorkSpaceService } from './workSpace.service';
import { CreateWorkSpaceDto, UserCreateArrayDto, WorkSpaceWorkFlow } from './dto/create-workspace.dto';
import { UpdateWorkSpaceDto } from './dto/update-workspace.dto';
import { UserDto, UserGroupDto, UsersAdminToUserGroupDto } from './dto/user-or-usergroup.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { FileInterceptor } from '@nestjs/platform-express';
import { BufferedFile } from 'src/common/interface/file.model';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { string } from 'joi';
import { CreateFileDto } from 'src/common/commonDto/create.file.dto';
import { CreateDocumentDto } from './dto/create-document.dto';
import { IdentifierLabelPaginationDto } from 'src/common/commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from 'src/common/commonDto/identifier.label.search.dto';
import {
  AddUserGroupToFolderDto,
  AddUserGroupToProjectDto,
  AddUserGroupToWorkSpaceDto,
  AddUsersToFolderGroupDto,
  AddUsersToProjectGroupDto,
  AddUserToFolderDto,
  AddUserToProjectDto,
  AddUserToWorkSpaceGroupDto,
} from './dto/all-workspace-user.dtos';
import { LazyLoadingDto } from './dto/lazy.loading.dto';
import { LazyLoadingPathIdDto } from 'src/common/dto/lazy.loading.path.id';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { UserDeleteArrayDto } from './dto/delete-workspace.dto';
import { SubRoles } from 'src/common/const/roles.enum';
import { GroupAdminGuard } from './quards/usergroup.admin.guard';

/**
 * WorkSpace Controller
 */
@ApiTags('workspace')
@ApiBearerAuth('JWT-auth')
@Controller('workspace')
export class WorkSpaceController {
  constructor(private readonly workspaceService: WorkSpaceService) {}

  /////////////////////////////// WORKSPACE   create-update-delete and finds //////////////////////////////////////////

  @ApiBody({
    type: CreateWorkSpaceDto,
    description: 'create  Workspace ',
  })
  @Roles({ roles: [SubRoles.CreateWorkspace] })
  @Post()
  create(@Body() createWorkSpaceDto: CreateWorkSpaceDto, @Headers() header) {
    return this.workspaceService.create(createWorkSpaceDto, header);
  }

  @ApiBody({
    type: WorkSpaceWorkFlow,
    description: 'add workflow to  Workspace ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('addWorkFlowToWorkSpace/1/2/3/4/5/6')
  addWorkFlowToWorkSpace(@Body() workSpaceWorkFlow: WorkSpaceWorkFlow, @Headers() header) {
    return this.workspaceService.addWorkFlowToWorkSpace(workSpaceWorkFlow, header);
  }

  // @Roles({ roles: [SubRoles.UpdateWorkspace] })
  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateWorkSpaceDto: UpdateWorkSpaceDto, @Headers() header) {
  //   return this.workspaceService.update(id, updateWorkSpaceDto, header);
  // }   //gecici kapatıldı

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateWorkSpaceDto: any, @Headers() header) {
    return this.workspaceService.update(id, updateWorkSpaceDto, header);
  }



  @Roles({ roles: [SubRoles.DeleteWorkspace] })
  @Delete(':id')
  delete(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.delete(id, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('')
  @NoCache()
  findAllByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.workspaceService.findAllByRealm(neo4jQuery, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get(':id')
  @NoCache()
  findOneById(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.findOneById(id, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('children/:id')
  @NoCache()
  findChildrenOfWorkSpaceAsTree(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.findChildrenOfWorkSpaceAsTree(id, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('children/get/lazy')
  @NoCache()
  findOneLevelOfWorkSpaceTree(@Body() lazyLoadingDto: LazyLoadingDto, @Headers() header) {
    return this.workspaceService.findOneLevelOfWorkSpaceTree(lazyLoadingDto, header);
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('all/workSpacesWithStructures')
  getAllWorkSpacesWithStructures(@Headers() header) {
    return this.workspaceService.getAllWorkSpacesWithStructures(header);
  }
  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workSpaceWithStructuresById/:id')
  getWorkSpaceWithStructuresById(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.getWorkSpaceWithStructuresById(id, header);
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('all/workSpaces')
  getAllWorkSpaces(@Headers() header) {
    return this.workspaceService.getAllWorkSpaces(header);
  }

  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  ////////////////////////////// SEARCH   ///////////////////////////////////////////////////////////////////////////
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search/allfields')
  //@Unprotected()
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() idLabelSearchString: IdentifierLabelSearchDto,
  ) {
    return this.workspaceService.findWithSearchString(header, neo4jQuery, idLabelSearchString);
  }

  //  @Get('/searchByColumn')
  //  //@Unprotected()
  //
  //  @NoCache()
  //  findWithSearchStringByColumn(
  //    @Headers() header,
  //    @Query() neo4jQuery: PaginationParams,
  //    @Query() searchParams: SearchParams,
  //  ) {
  //    const { searchColumn, searchType, searchString } = searchParams;

  //    return this.componentService.findWithSearchStringByColumn(
  //      header,
  //      neo4jQuery,
  //      searchColumn,
  //      searchString,
  //      searchType,
  //    );
  //  }

  //  @Get('/search/order')
  //  //@Unprotected()
  //
  //  @NoCache()
  //  findWithSearchStringOrderSearchedString(
  //    @Query() neo4jQuery: PaginationParams,
  //    @Query('searchString') searchString: string,
  //    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  //    @Headers() header,
  //  ) {
  //    return this.componentService.findWithSearchStringWithSearchedStringTotalCount(
  //      header,
  //      neo4jQuery,
  //      searchString,
  //      searchedStringTotalCount,
  //    );
  //  }
  //  @Get('/searchByColumn/order')
  //  //@Unprotected()
  //
  //  @NoCache()
  //  findWithSearchStringByColumnOrderSearchedString(
  //    @Headers() header,
  //    @Query() neo4jQuery: PaginationParams,
  //    @Query() searchParams: SearchParams,
  //    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  //  ) {
  //    const { searchColumn, searchType, searchString } = searchParams;

  //    return this.componentService.findWithSearchStringByColumnWithSearchedStringTotalCount(
  //      header,
  //      neo4jQuery,
  //      searchColumn,
  //      searchString,
  //      searchType,
  //      searchedStringTotalCount,
  //    );
  //  }
  //  @Get('/search/totalCount')
  //  //@Unprotected()
  //
  //  @NoCache()
  //  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
  //    return this.componentService.findWithSearchStringTotalCount(header, searchString);
  //  }

  //  @Get('/searchByColumn/totalCount')
  //  //@Unprotected()
  //
  //  @NoCache()
  //  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
  //    const { searchColumn, searchType, searchString } = searchParams;
  //    return this.componentService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  // }

  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //////////////////////////// FILE UPLOAD and OTHERS FILE OPERATIONS /////////////////////////////////////////////
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single file',
  })
  @ApiConsumes('multipart/form-data')
  async uploadSingle(@Headers() header, @Body() parent: CreateDocumentDto, @UploadedFile('file') file: BufferedFile) {
    return await this.workspaceService.uploadSingle(header, parent, file);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('string/single')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        parent: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single file',
  })
  @ApiConsumes('multipart/form-data')
  async uploadSingleWithString(@Headers() header, @Body() parent: string, @UploadedFile('file') file: BufferedFile) {
    const pr = JSON.parse(parent['parent']);
    return await this.workspaceService.uploadSingle(header, pr, file);
  }

  // @Patch('update/document')
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('workspace/documentUpdate')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        parent: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single file',
  })
  @ApiConsumes('multipart/form-data')
  async updateUploadedFile(@Headers() header, @Body() parent: string, @UploadedFile('file') file: BufferedFile) {
    const pr = JSON.parse(parent['parent']);
    const id = JSON.parse(parent['id']);
    return await this.workspaceService.updateFile(id, header, pr, file);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('file/:id')
  remove(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.deleteFile(id, header);
  }

  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  /////////////////////////////// FOLDER  create-update-delete and finds ///////////////////////////////////////////////////

  @ApiBody({
    type: CreateFolderDto,
    description: 'create folder ',
  })
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('/folder')
  createFolder(@Body() createFolderDto: CreateFolderDto, @Headers() header) {
    return this.workspaceService.createFolder(createFolderDto, header);
  }
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Patch('/folder/:id')
  updateFolder(@Param('id') id: string, @Body() updateFolderDto: UpdateFolderDto, @Headers() header) {
    return this.workspaceService.updateFolder(id, updateFolderDto, header);
  }
  @Roles({ roles: ['Delete Workorder'] })
  @Delete('/folder/:id')
  deleteFolder(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.deleteFolder(id, header);
  }
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  /////////////////////////////// PROJECT  create-update-delete ///////////////////////////////////////////////////

  @ApiBody({
    type: CreateProjectDto,
    description: 'create project ',
  })
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('/project')
  createProject(@Body() createProjectDto: CreateProjectDto, @Headers() header) {
    return this.workspaceService.createProject(createProjectDto, header);
  }
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Patch('/project/:id')
  updateProject(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto, @Headers() header) {
    return this.workspaceService.updateProject(id, updateProjectDto, header);
  }
  @Roles({ roles: ['Delete Workorder'] })
  @Delete('/project/:id')
  deleteProject(@Param('id') id: string, @Headers() header) {
    return this.workspaceService.deleteProject(id, header);
  }
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  /////////////////////////////////// FOLDER-PROJECT //////////////////////////////////////////////////////////
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/parent/children')
  @ApiBody({
    type: IdentifierLabelPaginationDto,
    description: 'List  Folder / Project Children ',
  })
  findParentChildren(@Body() identifierLabelPaginationDto: IdentifierLabelPaginationDto, @Headers() header) {
    return this.workspaceService.findParentChildren(identifierLabelPaginationDto, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/parent/node')
  @ApiBody({
    type: IdentifierLabelDto,
    description: 'Get  Folder / Project by Id and Label ',
  })
  findChildNodeOfWorkspaceById(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    return this.workspaceService.findChildNodeOfWorkspaceById(identifierLabelDto, header);
  }
  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //
  // @Post('/addUserToAWorkSpace/:workSpaceId/:userId')
  // addUserToAWorkSpace(@Param('workSpaceId') workSpaceId: string,@Param('userId') userId: string, @Headers() header) {
  //   return this.workspaceService.addUserToAWorkSpace(workSpaceId, userId, header);
  // }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/removeUserFromAWorkSpace/:workSpaceId/:userId')
  removeUserFromAWorkSpace(
    @Param('workSpaceId') workSpaceId: string,
    @Param('userId') userId: string,
    @Headers() header,
  ) {
    return this.workspaceService.removeUserFromAWorkSpace(workSpaceId, userId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/removeUserGroupFromAWorkSpace/:workSpaceId/:userGroupId')
  removeUserGroupFromAWorkSpace(
    @Param('workSpaceId') workSpaceId: string,
    @Param('userGroupId') userGroupId: string,
    @Headers() header,
  ) {
    return this.workspaceService.removeUserGroupFromAWorkSpace(workSpaceId, userGroupId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/addDefaultWorkSpace/:workSpaceId/:userId/:isNewUser?')
  addDefaultWorkSpace(
    @Param('workSpaceId') workSpaceId: string,
    @Param('userId') userId: string,
    @Headers() header,
    @Param('isNewUser') isNewUser?: boolean,
  ) {
    return this.workspaceService.addDefaultWorkSpace(workSpaceId, userId, header, isNewUser);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/deleteDefaultWorkSpace/:workSpaceId/:userId')
  deleteDefaultWorkSpace(
    @Param('workSpaceId') workSpaceId: string,
    @Param('userId') userId: string,
    @Headers() header,
  ) {
    return this.workspaceService.deleteDefaultWorkSpace(workSpaceId, userId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/addPinnedWorkSpace/:workSpaceId/:userId')
  addPinnedWorkSpace(@Param('workSpaceId') workSpaceId: string, @Param('userId') userId: string, @Headers() header) {
    return this.workspaceService.addPinnedWorkSpace(workSpaceId, userId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/deletePinnedWorkSpace/:workSpaceId/:userId')
  deletePinnedWorkSpace(@Param('workSpaceId') workSpaceId: string, @Param('userId') userId: string, @Headers() header) {
    return this.workspaceService.deletePinnedWorkSpace(workSpaceId, userId, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getDefaultWorkSpaceOfUser/:userId')
  @NoCache()
  getDefaultWorkSpaceOfUser(@Param('userId') userId: string, @Headers() header) {
    return this.workspaceService.getDefaultWorkSpaceOfUser(userId, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getPinnedWorkSpacesOfUser/:userId')
  @NoCache()
  getPinnedWorkSpacesOfUser(@Param('userId') userId: string, @Headers() header) {
    return this.workspaceService.getPinnedWorkSpacesOfUser(userId, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpacesGroupsByWorkSpacesId/:id')
  @NoCache()
  getWorkSpaceGroupsByWorkSpaceId(@Param('id') id: string, @Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.workspaceService.getWorkSpaceGroupsByWorkSpaceId(id, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpaceUsersByWorkSpaceId/:id')
  @NoCache()
  getWorkSpaceUsersByWorkSpaceId(@Param('id') id: string, @Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.workspaceService.getWorkSpaceUsersByWorkSpaceId(id, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/addUserToWorkSpace/:workSpaceId')
  @ApiBody({ type: UserCreateArrayDto })
  addUserToWorkSpace(@Body() data: UserCreateArrayDto, @Param('workSpaceId') workSpaceId: string, @Headers() header) {
    return this.workspaceService.addUserToWorkSpace(data, workSpaceId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/addUserGroupToWorkSpace')
  @ApiBody({ type: AddUserGroupToWorkSpaceDto })
  addUserGroupToWorkSpace(@Body() data: AddUserGroupToWorkSpaceDto, @Headers() header) {
    console.log('asssssssssssssssssssssssssssss-----------------------------------assssssssssssssss');

    return this.workspaceService.addUserGroupToWorkSpace(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/addUsersToWorkSpaceGroup')
  @ApiBody({ type: AddUserToWorkSpaceGroupDto })
  addUsersToWorkSpaceGroup(@Body() data: AddUserToWorkSpaceGroupDto, @Headers() header) {
    return this.workspaceService.addUsersToWorkSpaceGroup(data, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/userGroups/getFolderUserGroups/:id/:folderId')
  @NoCache()
  getFolderUserGroupsByWorkSpaceIdAndFolderId(
    @Param('id') id: string,
    @Param('folderId') folderId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getFolderUserGroupsByWorkSpaceIdAndFolderId(id, folderId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/users/getUsersOfFolder/:id/:folderId')
  @NoCache()
  getFolderUsersByWorkSpaceIdAndFolderId(
    @Param('id') id: string,
    @Param('folderId') folderId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getFolderUsersByWorkSpaceIdAndFolderId(id, folderId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/users/addUsersToFolder')
  @ApiBody({
    type: AddUserToFolderDto,
  })
  addUsersToFolder(@Body() data: AddUserToFolderDto, @Headers() header) {
    return this.workspaceService.addUsersToFolder(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/users/addUserGroupToFolder')
  @ApiBody({
    type: AddUserGroupToFolderDto,
  })
  addUserGroupToFolder(@Body() data: AddUserGroupToFolderDto, @Headers() header) {
    return this.workspaceService.addUserGroupToFolder(data, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/users/getUserOfFolderGroup/:id/:folderId/:groupId')
  @NoCache()
  getUsersOfAnUserGroupOfFolder(
    @Param('id') id: string,
    @Param('folderId') folderId: string,
    @Param('groupId') groupId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getUsersOfAnUserGroupOfFolder(id, folderId, groupId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/users/addUsersToFolderGroup')
  @ApiBody({
    type: AddUsersToFolderGroupDto,
  })
  addUsersToFolderGroup(@Body() data: AddUsersToFolderGroupDto, @Headers() header) {
    return this.workspaceService.addUsersToFolderGroup(data, header);
  }

  //? Project

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/userGroups/getUsersOfProject/:id/:projectId')
  @NoCache()
  getProjectUsersByWorkSpaceIdAndProjectId(
    @Param('id') id: string,
    @Param('projectId') projectId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getProjectUsersByWorkSpaceIdAndProjectId(id, projectId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/userGroups/getUserOfProjectGroup/:id/:projectId/:groupId')
  @NoCache()
  getUsersOfAnUserGroupOfProject(
    @Param('id') id: string,
    @Param('projectId') projectId: string,
    @Param('groupId') groupId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getUsersOfAnUserGroupOfProject(id, projectId, groupId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/userGroups/getProjectUserGroups/:id/:projectId')
  @NoCache()
  getProjectUserGroupsByWorkSpaceIdAndProjectId(
    @Param('id') id: string,
    @Param('projectId') projectId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getProjectUserGroupsByWorkSpaceIdAndProjectId(id, projectId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/users/addUsersToProject')
  @ApiBody({
    type: AddUserToProjectDto,
  })
  addUsersToProject(@Body() data: AddUserToProjectDto, @Headers() header) {
    return this.workspaceService.addUsersToProject(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/userGroups/addUserGroupToProject')
  @ApiBody({
    type: AddUserGroupToProjectDto,
  })
  addUserGroupToProject(@Body() data: AddUserGroupToProjectDto, @Headers() header) {
    return this.workspaceService.addUserGroupToProject(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/users/addUsersToProjectGroup')
  @ApiBody({
    type: AddUsersToProjectGroupDto,
  })
  addUsersToProjectGroup(@Body() data: AddUsersToProjectGroupDto, @Headers() header) {
    return this.workspaceService.addUsersToProjectGroup(data, header);
  }

  @ApiBody({
    type: LazyLoadingPathByIdDto,
    description: '',
  })
  @HttpCode(200)
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/tree/lazyloadingByPath')
  getPathById(@Body() lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, @Headers() header) {
    return this.workspaceService.getPathById(lazyLoadingPathByIdDto, header);
  }

  @ApiBody({
    type: IdentifierLabelDto,
    description: '',
  })
  @HttpCode(200)
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/get/container/usersOrGroups')
  getUsersOrUserGroupsOfContainer(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.workspaceService.getUsersOrUserGroupsOfContainer(idLabel, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpaceUsersByWorkSpaceId/withoutRoles/:id')
  getWorkSpaceUsersByWorkSpaceIdWithoutRoles(
    @Param('id') id: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getWorkSpaceUsersByWorkSpaceIdWithoutRoles(id, neo4jQuery, header);
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpaceUsersByWorkSpaceId/with/searchString/:id')
  getWorkSpaceUsersByWorkSpaceIdWithSearchString(
    @Param('id') id: string,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Headers() header,
  ) {
    return this.workspaceService.getWorkSpaceUsersByWorkSpaceIdWithSearchString(id, neo4jQuery, searchString, header);
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpaceUsersByWorkSpaceId/and/folderId/with/searchString/:id/:folderId')
  getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
    @Param('id') id: string,
    @Param('folderId') folderId: string,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Headers() header,
  ) {
    return this.workspaceService.getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
      id,
      folderId,
      neo4jQuery,
      searchString,
      header,
    );
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/getWorkSpaceUsersByWorkSpaceId/and/projectId/with/searchString/:id/:projectId')
  getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
    @Param('id') id: string,
    @Param('projectId') projectId: string,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Headers() header,
  ) {
    return this.workspaceService.getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
      id,
      projectId,
      neo4jQuery,
      searchString,
      header,
    );
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/users/getUsersOfWorkSpaceGroup/:id/:groupId')
  @NoCache()
  getUsersOfAnUserGroupOfWorkSpace(
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workspaceService.getUsersOfAnUserGroupOfWorkSpace(id, groupId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/users/deleteUserFromWorkspace/:id')
  @ApiBody({
    type: UserDeleteArrayDto,
  })
  deleteUserFromWorkspace(@Body() data: UserDeleteArrayDto, @Param('id') workspaceId: string, @Headers() header) {
    return this.workspaceService.deleteUserFromWorkspace(data?.userIdArray, workspaceId, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Delete('/groups/deleteWorkspaceGroup/:userGroupId/:workSpaceId')
  deleteWorkSpaceGroup(
    @Param('workSpaceId') workSpaceId: string,
    @Param('userGroupId') userGroupId: string,
    @Headers() header,
  ) {
    return this.workspaceService.deleteWorkSpaceGroup(userGroupId, workSpaceId, header);
  }
  // @Unprotected()
  // @Post('/deneme7kafka')
  // async deneme7kafka(){
  //   await this.workspaceService.deneme7kafka();
  // }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/add/TaskTemplate/To/WorkSpace')
  addTaskTemplateToWorkSpace(@Body() taskWorkFlows: IdentifierLabelDto, @Headers() header) {
    return this.workspaceService.addTaskTemplateToWorkSpace(taskWorkFlows, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/get/All/WorkSpaces/On/Realm')
  @NoCache()
  getAllWorkSpacesOnRealm(@Headers() header) {
    return this.workspaceService.getAllWorkSpacesOnRealm(header);
  }


  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/get/properties/:id/:userId')
  getWorkSpace(
    @Headers() header,
    @Param('id') id: string,
    @Param('userId') userId?: string,
   
  ) {
    if (!userId) {
      return this.workspaceService.getWorkSpace(header, id);
    }
    else {
       return this.workspaceService.getWorkSpace( header,id , userId);
    }
  }


  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/get/userGroup/Of/container/:id')
  getUserGroupOfContainer(
    @Headers() header,
    @Param('id') id: string
  ) {
       return this.workspaceService.getUserGroupOfContainer( header,id );
  }


  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/get/groups/i/manage')
  groupsIManage(
    @Headers() header
  ) {
       return this.workspaceService.groupsIManage( header);
  }
 

 //@Roles({ roles: [SubRoles.UpdateWorkspace] })
 @UseGuards(GroupAdminGuard)
  @Post('/set/users/admin/for/usergroup')
  makeAdminUserOfGroup(@Body() usersAdminToUserGroupDto: UsersAdminToUserGroupDto, @Headers() header, @Req() request) {
    header.customRoleType = request.customRoleType;
    return this.workspaceService.makeAdminUserOfGroup(usersAdminToUserGroupDto, header);
  }


   
   @Roles({ roles: [SubRoles.ReadWorkspace] })
   @Get('/get/workspace/groups/users/:groupId')
   getAllUsersOfGroups(
    @Headers() header, @Param('groupId') groupId: string) {
       return this.workspaceService.getAllUsersOfGroups(header, groupId) 
  }

  

    @Roles({ roles: [SubRoles.ReadWorkspace] })
   @Get('/get/workspace/groups/by/workspaceid/:workSpaceId')
   getWorkSpaceGroups(
     @Param('workSpaceId') workSpaceId: string, @Headers() header) {
       return this.workspaceService.getWorkSpaceGroups(workSpaceId,header) 
  }
}


import { Body, Controller, Post, Headers, UploadedFile, UseInterceptors, Delete, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { AddGroupToContainerDto, AddUserToContainerGroupDto, ContainerType, DeleteUserToContainerGroupDto, UpdateGroupToContainerDto } from './dto/all-workspace-user.dtos';

import { ContainerService } from './container.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateDocumentToContainerDto } from './dto/container.dto';
import { SubRoles } from 'src/common/const/roles.enum';

/**
 * WorkSpace Controller
 */
@ApiTags('container')
@ApiBearerAuth('JWT-auth')
@Controller('container')
export class ContainerController {
  constructor(private readonly containerService: ContainerService) {}

  @Roles({ roles: [SubRoles.UpdateWorkspace] })  
  @Post('/addGroupToContainer')
  @ApiBody({ type: AddGroupToContainerDto })
  addUserGroupToWorkSpace(@Body() data: AddGroupToContainerDto, @Headers() header) {
    return this.containerService.addGroupToContainer(data, header);
  }
  @Roles({ roles: [SubRoles.UpdateWorkspace] }) 
  @Post('/updateWorkSpaceGroupName')
  @ApiBody({ type: UpdateGroupToContainerDto })
  updateWorkSpaceGroupName(@Body() data: UpdateGroupToContainerDto) {
    return this.containerService.updateWorkSpaceGroupName(data);
  }


  @Roles({ roles: [SubRoles.UpdateWorkspace] })  
  @Post('/addUsersToContainerGroup')
  @ApiBody({ type: AddUserToContainerGroupDto })
  addUsersToContainerGroup(@Body() data: AddUserToContainerGroupDto, @Headers() header) {
    return this.containerService.addUsersToContainerGroup(data, header);
  }
  @Roles({ roles: [SubRoles.UpdateWorkspace] }) 
  @Post('upload')
  @ApiBody({
    type:CreateDocumentToContainerDto
  })
   
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single file',
  })
  @ApiConsumes('multipart/form-data')
  // @ApiConsumes('multipart/form-data')
  async addDocumentToContainer(
    @Body() createDocumenttoContainerDto: CreateDocumentToContainerDto,
    @UploadedFile('file') file: Express.Multer.File,
    @Headers() header,
  ) {
    console.log(file);
    console.log(createDocumenttoContainerDto);
    return await this.containerService.addDocumentToContainer(createDocumenttoContainerDto, file, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] }) 
  @Delete('/deleteUsersFromGroup')
  @ApiBody({ type: DeleteUserToContainerGroupDto })
  deleteUsersFromGroup(@Body() data: DeleteUserToContainerGroupDto, @Headers() header) {
    return this.containerService.deleteUsersFromGroup(data, header);
  }
  @Roles({ roles: [SubRoles.UpdateWorkspace] }) 
  @Delete("/deleteContainerGroup/:containerType/:groupId/:containerId")
  deleteContainerGroup(@Param("containerType") containerType: ContainerType, @Param("groupId") groupId: string, @Param("containerId") containerId: string, @Headers() header) {
    return this.containerService.deleteContainerGroup(containerType, groupId, containerId, header);
  }
}

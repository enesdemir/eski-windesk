import { Body, Controller, Post, Headers, Get, Query, Param, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { Roles } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import {
  ContainerType,
  CreateContainerGroupDto,
  GetContainerAssigneeRolesDto,
  OperationalType,
} from '../dto/create-group.dto';
import { UserToContainerGroupDto, UserToContainerGroupsDto } from '../dto/create-user.dto';
import {
  CompositeContainerRolesDto,
  ContainerRolesDto,
  ProcessCompositeRolesDto,
  RolesForContainerAssigneeDto,
} from '../dto/roles-for-groups.dto';

import { UserContainerService } from '../services/users.container.service';
import { CompositeRoles, SubRoles } from 'src/common/const/roles.enum';
import { GroupAdminGuard } from 'src/common/quards/usergroup.admin.guard';

/**
 * User Contoller
 */
@ApiTags('User')
@ApiBearerAuth('JWT-auth')
@Controller('user/container')
export class UserContainerController {
  constructor(private readonly userContainerService: UserContainerService) {}

  @ApiOperation({
    summary: 'Gets User with id ',
    description:
      'If you want to get specific User in your organization use this route. It takes  query params which is  id',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/roles/:containerId/:containerType/')
  @ApiParam({ name: 'containerId' })
  @ApiParam({ name: 'containerType', enum: ContainerType })
   
  @NoCache()
  getContainerRoles(
    @Param('containerId') containerId: string,
    @Param('containerType') containerType: ContainerType,

    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
  ) {
    return this.userContainerService.getContainerRoles(containerId, containerType, neo4jQuery, header);
  }

  @ApiBody({
    type: ContainerRolesDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('create/roles')
   
  createContainerRoles(@Body() createContainerRolesDto: ContainerRolesDto, @Headers('') header) {
    return this.userContainerService.createContainerRoles(createContainerRolesDto, header);
  }

  @ApiBody({
    type: CompositeContainerRolesDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('create/composite/roles')
   
  createCompositeRoles(@Body() createContainerRolesDto: CompositeContainerRolesDto, @Headers('') header) {
    return this.userContainerService.createCompositeRoles(createContainerRolesDto, header);
  }

  @ApiBody({
    type: ProcessCompositeRolesDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('process/composite/roles')
   
  processCompositeRoles(@Body() processCompositeRolesDto: ProcessCompositeRolesDto, @Headers('') header) {
    return this.userContainerService.processCompositeRoles(processCompositeRolesDto, header);
  }

  @ApiBody({
    type: ContainerRolesDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.DeleteUser] })
  @Post('delete/roles')
   
  deleteRolesFromContainer(@Body() deleteContainerRolesDto: ContainerRolesDto, @Headers('') header) {
    return this.userContainerService.deleteRolesFromContainer(deleteContainerRolesDto, header);
  }

  @ApiBody({
    type: CreateContainerGroupDto,
    description: 'Store User structure',
  })

  @Roles({ roles: [CompositeRoles.User_Group_Administrator] })
  @Post('/groups/')
   
  createContainerGroup(@Body() createContainerGroupDto: CreateContainerGroupDto, @Headers('') header) {

    return this.userContainerService.createContainerGroup(createContainerGroupDto, header);
  }




  /**
   * Get User by userid
   */
  @Roles({ roles: [SubRoles.ReadUser] })
  @Get('/groups/:containerId/:containerType/:operationalType')
  @NoCache()
  @ApiParam({ name: 'containerId' })
  @ApiParam({ name: 'containerType', enum: ContainerType })
  @ApiParam({ name: 'operationalType', enum: OperationalType })
   
  getContainerGroups(
    @Param('containerId') containerId: string,
    @Param('containerType') containerType: ContainerType,
    @Param('operationalType') operationalType: OperationalType,
    @Query() neo4jQuery: PaginationParams,
    @Headers('') header,
  ) {
    return this.userContainerService.getContainerGroups(
      containerId,
      containerType,
      operationalType,
      neo4jQuery,
      header,
    );
  }

  @ApiBody({
    type: UserToContainerGroupDto,
    description: 'Store User structure',
  })

  //@Roles({ roles: [SubRoles.UpdateUser] })
  @UseGuards(GroupAdminGuard)
  @Post('/users/groups')
   
  usersToContainerGroup(@Body() createWorkSpaceRolesDto: UserToContainerGroupDto, @Headers('') header, @Req() request) {
    header.customRoleType = request.customRoleType;
    return this.userContainerService.usersToContainerGroup(createWorkSpaceRolesDto, header);
  }

  @ApiBody({
    type: RolesForContainerAssigneeDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.UpdateUser] })
  @Post('/assignee/roles/')
   
  rolesToContainerAssignee(@Body() rolesForGroupDto: RolesForContainerAssigneeDto, @Headers('') header: any) {
    return this.userContainerService.rolesToContainerAssignee(rolesForGroupDto, header);
  }

  @ApiBody({
    type: GetContainerAssigneeRolesDto,
    description: 'Store User structure',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('get/assignee/roles/')
   
  getRolesOfAssignee(@Body() rolesForGroupDto: GetContainerAssigneeRolesDto, @Headers('') header: any) {
    return this.userContainerService.getRolesOfAssignee(rolesForGroupDto, header);
  }

  @ApiBody({
    type: UserToContainerGroupsDto,
    description: 'Store User structure',
  })
  //@Roles({ roles: [SubRoles.UpdateUser] })
  @UseGuards(GroupAdminGuard)
  @Post('/users/groups/v2')
  usersToContainerGroups(@Body() createWorkSpaceRolesDto: UserToContainerGroupsDto, @Headers('') header, @Req() request) {
    header.customRoleType = request.customRoleType;
    return this.userContainerService.usersToContainerGroups(createWorkSpaceRolesDto, header);
  }
}

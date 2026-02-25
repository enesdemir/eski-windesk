import { Controller, Get, HttpCode, Headers, Post, Body, Delete } from '@nestjs/common';
import { RoleService } from '../services/role.service';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CompositeSubRolesDto, RoleCreateDto } from '../dto/role.dto';
import { CompositeRoles, SubRoles } from 'src/common/const/roles.enum';


@ApiTags('Role')
@ApiBearerAuth('JWT-auth')
@Controller('role')
export class RoleController {
  constructor(private readonly roleService: RoleService) { }


  // @ApiOperation({
  //     summary: 'Gets all Roles',
  //     description: 'Gets all Roles by realm name',
  //   })
  //   @Get('/')
  //   @NoCache()
  //   @HttpCode(200)

  //   async findAll( @Headers() header) {
  //     return this.roleService.findAll( header);
  //   }




  @ApiOperation({
    summary: 'Delete All Keycloak Roles',
    description: 'Delete all keycloak roles by realm name',
  })
  @Roles({ roles: [CompositeRoles.Admin] })
  @Delete('/')
  @NoCache()
  async deleteAllKeycloakRoles(@Headers() header) {
    return this.roleService.deleteAllKeycloakRoles(header)
  }

  @ApiOperation({
    summary: 'Create Keycloak Roles',
    description: 'Create keycloak roles',
  })
  @Post('/addKeycloakRoles')
  async addKeycloakRoles(@Headers() header) {
    return this.roleService.addKeycloakRoles(header)
  }


  @ApiOperation({
    summary: 'Get Composite Sub Roles',
    description: 'Get Composite Sub Roles',
  })
  @Roles({ roles: [SubRoles.ReadUser] })
  @Post('/composite-sub-role')
  @ApiBody({ type: CompositeSubRolesDto })
  async getCompositeSubRoles(@Body() compositeSubRoleDto: CompositeSubRolesDto, @Headers() header) {
    return this.roleService.getCompositeSubRoles(compositeSubRoleDto, header)
  }


  @ApiOperation({
    summary: 'Sync Keycloak Roles',
    description: 'Sync keycloak roles',
  })
  @Post('/syncKeycloakRoles')
  async syncKeycloakRoles(@Headers() header) {
    return this.roleService.syncKeycloakRoles(header)
  }
}

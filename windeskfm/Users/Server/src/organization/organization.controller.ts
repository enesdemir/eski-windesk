import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { OrganizationService } from './organization.service';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiBody({ type: CreateOrganizationDto })
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('createFacility')
  async createFacility(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createFacility(createOrganizationDto.realm);
  }
  
  // @ApiBody({ type: CreateOrganizationDto })
  // @Roles({ roles: [SubRoles.CreateWorkorder] })
  // @Post('createFacility/temp')
  // async createFacility1(@Body() createOrganizationDto: CreateOrganizationDto) {
  //   return this.organizationService.createFacility1(createOrganizationDto.realm);
  // }

  // create admin users
  @ApiBody({ type: CreateOrganizationDto })
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('createAdminUsers')
  async createAdminUsers(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createAdminUsers(createOrganizationDto.realm);
  }
  
}

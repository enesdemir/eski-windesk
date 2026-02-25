import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { OrganizationService } from './organization.service';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiBody({ type: CreateOrganizationDto })
  @Post('createFacility')
  async createNotification(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createNotification(createOrganizationDto.realm);
  }

  @ApiBody({ type: CreateOrganizationDto })
  @Post('createFacility/addCreatedByUserType')
  async createCreatedByUserType(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createCreatedByUserType(createOrganizationDto.realm);
  }

  
  // @ApiBody({ type: CreateOrganizationDto })
  // @Post('createFacility/addApproverGroup')
  // async createAssignApproverGroup(@Body() createOrganizationDto: CreateOrganizationDto) {
  //   return this.organizationService.createAssignApproverGroup(createOrganizationDto.realm);
  // }
}

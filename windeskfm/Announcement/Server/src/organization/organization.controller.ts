import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { OrganizationService } from './organization.service';
import { Unprotected } from 'nest-keycloak-connect';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiBody({ type: CreateOrganizationDto })
  @Unprotected()
  @Post('createFacility')
  async createFacility(@Body() createOrganizationDto: CreateOrganizationDto) {
    return this.organizationService.createFacility(createOrganizationDto.realm);
  }
}

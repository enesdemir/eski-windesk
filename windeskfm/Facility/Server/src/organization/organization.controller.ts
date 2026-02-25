import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Roles, Unprotected } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateOrganizationDto } from './dtos/create.organization.dto';
import { OrganizationService } from './organization.service';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @ApiOperation({
    summary: 'create organization  nodes ',
    description: 'create organization  nodes ',
  })
  @Post('')

  createInfraNodes(@Body() createFacilityDto: CreateOrganizationDto) {
    return this.organizationService.create(createFacilityDto);
  }


  @ApiOperation({
    summary: 'create addtional type nodes for wintegretion ',
    description: 'create addtional type nodes for wintegretion',
  })

  @Post('/additionalTypeNodes')
  additionalNodes(@Headers() header) {
    return this.organizationService.additionalNodes(header);
  }

  @ApiOperation({
    summary: 'Create Neo4j fulltext index for Space indexing',
    description: 'Creates a fulltext index on Building, Block, Floor, Space nodes for name and code fields. This enables fast fulltext search on these nodes.',
  })
  @Post('/create-space-index')
  createSpaceIndex(@Headers() header) {
    return this.organizationService.spaceIndexing(header);
  }

  // @ApiOperation({
  //   summary: 'create addtional type nodes for wintegretion (Temp) ',
  //   description: 'create addtional type nodes for wintegretion (Temp)',
  // })
  // @Post('/additionalTypeNodes/temp')
  // @Roles({ roles: [SubRoles.ReadArchitecture] })
  
  // additionalNodesTemp(@Headers() header) {
  //   return this.organizationService.additionalNodesTemp(header);
  // }

  

}

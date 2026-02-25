import { Body, Controller, Get, Param, Patch, Post, Query, Headers } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateFacilityDto } from './dtos/create.facility.dto';
import { UpdateFacilityDto } from './dtos/update.facility.dto';
import { Facility } from './entities/facility.entity';
import { FacilityService } from './facility.service';
import { Roles } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('Facility')
@Controller('facility')
@ApiBearerAuth('JWT-auth')
export class FacilityController {
  constructor(private readonly facilityService: FacilityService) {}

  @ApiOperation({
    summary: 'Gets facility with id ',
    description:
      'If you want to get specific facility in your organization use this route. It takes  query params which is  id',
  })
  @ApiBody({
    type: CreateFacilityDto,
    description: 'Store product structure',
  })

  @Roles({ roles: [SubRoles.CreateArchitecture] }) 
  @Post('')
   
  createFacility(@Body() createFacilityDto: CreateFacilityDto): Promise<Facility> {
    return this.facilityService.create(createFacilityDto);
  }

  @ApiBody({
    type: UpdateFacilityDto,
    description: 'update  facility structure',
  })

  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  @Patch('/:id')
   
  updateFacility(@Param('id') id: string, @Query() query: LabelDto, @Body() updateFacilityDto: UpdateFacilityDto) {
    const { label } = query;
    return this.facilityService.update(id, label, updateFacilityDto);
  }
  @ApiOperation({
    summary: 'Gets all facilities ',
    description:
      'If you want to get all facilities in your organization use this route. It takes no path or query params',
  })
  @ApiOperation({
    summary: 'Gets facility with realm ',
    description:
      'If you want to get specific facility in your organization use this route. It takes  query params which is  realm',
  })

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/timeZones')
  @NoCache()
   
  getFacilityTimeZonesByRealm(@Headers('') header) {
    return this.facilityService.getFacilityTimeZonesByRealm(header);
  }

  @ApiOperation({
    summary: 'Gets facility with realm ',
    description:
      'If you want to get specific facility in your organization use this route. It takes  query params which is  realm',
  })

  
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/:realm')
  @NoCache()
   
  getFacilityByRealm(@Param('realm') realm: string): Promise<Facility> {
    return this.facilityService.findOneByRealm(realm);
  }
}

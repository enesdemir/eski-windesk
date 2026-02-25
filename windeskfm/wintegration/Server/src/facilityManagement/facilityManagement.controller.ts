import { Controller, Post,Body,Headers } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { facilityManagementService } from './facilityManagement.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateStructureDtoArr, UpdateStructureDto } from './dtos/create.facilirt.structure.dto';
import { Roles } from 'nest-keycloak-connect';

@ApiBearerAuth('JWT-auth')
@ApiTags('facilityManagement')
@Controller('facilityManagement')
export class FacilityManagementController {
  constructor(private readonly facilityManagementService: facilityManagementService) {}

  @Post('/createFacilityStructure') 

  @ApiBody({
    type: CreateStructureDtoArr,
    description: 'create  Types ',
  })
  async createFacilityStructure( @Body() data: CreateStructureDtoArr, @Headers() header) {
    
    return await this.facilityManagementService.importFacility(data,header);
  }


  @Post('/updateFacilityStructure') 

  @ApiBody({
    type: UpdateStructureDto,
    description: 'create  Types ',
  })
  async updateFacilityStructure( @Body() data: UpdateStructureDto, @Headers() header) {
    console.log(data);
    
    return await this.facilityManagementService.updateFacilityStructure(data,header);
  }
}

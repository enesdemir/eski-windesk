import { Headers,Body, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';


import { Roles, Unprotected} from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { OrganizationService } from './organization.service';

@ApiTags('organization')
@ApiBearerAuth('JWT-auth')
@Controller('organization')
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

 

  @ApiOperation({
    summary: 'create classification',
    description: 'create  classification ',
  })
  @Post('')
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })

  createClassifications(@Headers() header) {
    return this.organizationService.createClassifications(header);
  }
   

}




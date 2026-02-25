import { Controller, Get, Headers } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { ListClassificationService } from '../services/list.classification.service';

@ApiTags('list-classification')
@ApiBearerAuth('JWT-auth')
@Controller('list-classification')
export class ListClassificationController {
  constructor(private readonly classificationService: ListClassificationService) {}

  @Get('/get/firstLevel/classifications')
   
  @NoCache()
  findClassificationsOneLevel(@Headers() header) {
    return this.classificationService.findClassificationsOneLevel(header);
  }
}

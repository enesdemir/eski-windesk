import { Controller, Get, Post, Body, Param, Delete, Patch, Header, Headers, Query } from '@nestjs/common';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { WinformDataOperationService } from './winform.data_operation.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { IdentifierLabelCodeDto } from 'src/common/commonDto/identifier.label.code.dto';



@ApiTags('workorderWinformDataOperation')
@ApiBearerAuth('JWT-auth')
@NoCache()
@Controller('workorderWinformDataOperation')
export class WinformDataOperationController {
  constructor(private readonly winformDataOperationService: WinformDataOperationService) {}


   
  @ApiBody({
    //type: CreateWinformRelationDto,
    description: 'create  workorder-Winform data node',
  })
  @Post('')
  createWinformData(@Body() winformData: Object, @Headers() header) {
    return this.winformDataOperationService.create(winformData, header);
  }
   
  @ApiBody({
    description: 'update  workorder-winform data node',
  })
  @Patch('')
  updateWinformData( @Body() winformData: Object, @Headers() header) {
    return this.winformDataOperationService.update(winformData, header);
  }

   
  @Delete('')
  @NoCache()
  delete(@Query() identifierLabelCodeDto: IdentifierLabelCodeDto,  @Headers() header) {
    return this.winformDataOperationService.delete(identifierLabelCodeDto, header);
  }

   
  @Get('')
  @NoCache()
  findOneNodeById(@Query() idLabel: IdentifierLabelCodeDto,  @Headers() header) {
    return this.winformDataOperationService.findOneNodeById(idLabel, header);
  }
}

import {
  Controller,
  Delete,
  Param,
  Headers,
  Put,
  UseInterceptors,
  UploadedFile,
  Req,
  Post,
  Body,
  Get,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { BufferedFile } from 'src/common/interface/file.model';
import { FileInterceptor } from '@nestjs/platform-express';
import { SubRoles } from 'src/common/const/roles.enum';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { SiteService } from '../services/site.service';

interface SiteDto {
  siteId: string;
  spaceReferenceId: string;
  spaceCode: string;
  spaceName: string;
  spaceDescription: string;
  spaceKey: string;
  spaceCategory: string;
  architecturalCode: string;
  architecturalName: string;
  netArea: number;
}

@ApiTags('Site')
@ApiBearerAuth('JWT-auth')
@Controller('site')
export class SiteController {
  constructor(private readonly siteService: SiteService) {}

  @Roles({ roles: [SubRoles.CreateWorkspace] })
  @Post('connectSiteWithSpace')
  @ApiBody({
    type: 'createSiteDto',
    description: 'create connection between site and space',
  })
  @NoCache()
  connectSiteWithSpace(@Headers() header, @Body() siteDto: SiteDto) {
    console.log('siteDto000000', siteDto);

    return this.siteService.connectSiteWithSpace(siteDto);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('siteByWsId/:workspaceId')
  @NoCache()
  getSiteByWsId(@Headers() header, @Param('workspaceId') workspaceId: string) {
    console.log('workspaceId00000', workspaceId);
    return this.siteService.getSiteByWsId(workspaceId);
  }
}

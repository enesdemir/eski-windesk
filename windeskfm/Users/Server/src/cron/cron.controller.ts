import { Body, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { Unprotected } from 'nest-keycloak-connect';
import { CronService } from './cron.service';


@ApiTags('Cron')
@Controller('cron')
export class CronController {
  constructor(private readonly cronService: CronService) {}

  @Get('/relogin')
  @NoCache()
  @Unprotected()
  reloginServiceAccount() {
    return this.cronService.reloginServiceAccount();
  }


  @Get('/add/serviceUser')
  @NoCache()
  @Unprotected()
  addServiceUser() {
    return this.cronService.addServiceUser();
  }


  @Get('/kill/connections')
  @NoCache()
  @Unprotected()
  killConnection() {
    return this.cronService.dropDbConnections();
  }
}
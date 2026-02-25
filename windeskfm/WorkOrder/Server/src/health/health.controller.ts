import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheckService, HealthCheck } from '@nestjs/terminus';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { Unprotected } from 'nest-keycloak-connect';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  @Unprotected()
  @NoCache()
  async check() {
    // const createdFormResponse = await this.formResponseService.createFormResponse({
    //   revisionId: 3078,
    //   responseJson: 'deneme',
    //   realm: 'IFM',
    // });

    // const uptadedFormResponse = await this.formResponseService.updateFormResponse({
    //   formResponseId: 3177,
    //   responseJson: 'deneme1',
    // })

    // const deletedFormResponse = await this.formResponseService.deleteFormResponse(3176)

    // const submittedFormResponse = await this.formResponseService.submitFormResponse(3177)
    return this.health.check([]);
  }

  @Get('/debug-sentry')
  @NoCache()
  @Unprotected()
  getError() {
    throw new Error('My first WorkOrder Sentry error!');
  }

  @Get('/time')
  @NoCache()
  @Unprotected()
  getServerTime() {
    return {
      timestamp: Date.now(),
      iso: new Date().toISOString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }
}

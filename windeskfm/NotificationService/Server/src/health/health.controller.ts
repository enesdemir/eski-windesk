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
  check() {
    return this.health.check([]);
  }

  @Get('/debug-sentry')
  @NoCache()
  @Unprotected()
  getError() {
    throw new Error('My first NotificationService Sentry error!');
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

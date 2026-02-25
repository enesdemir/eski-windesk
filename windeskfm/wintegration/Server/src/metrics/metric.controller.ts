

import { Controller, Get, Res } from '@nestjs/common';
import { MetricService } from './metric.service';
import { Response } from 'express';
import { Unprotected } from 'nest-keycloak-connect';
import { NoCache } from '@signumtte/ifmcommon/dist';

@Controller()
export class MetricsController {
   constructor(private readonly metricService: MetricService) {}



  @Get('metrics')
  @NoCache()
  @Unprotected()
  async getMetrics(@Res() res) {
    const metrics = await this.metricService.getMetrics();
    res.set('Content-Type', 'text/plain');
    res.send(metrics);
  }
  
}


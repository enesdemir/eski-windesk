import { Module } from '@nestjs/common';
import { MetricService } from './metric.service';
import { MetricsController } from './metric.controller';

@Module({
  controllers:[MetricsController],
  providers: [MetricService],
  exports: [MetricService],
})
export class MetricModule {}

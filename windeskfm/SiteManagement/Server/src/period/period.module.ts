import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { PeriodService } from './services/period.service';
import { PeriodRepository } from './repositories/period.repository';
import { PeriodResolver } from './period.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [PeriodService, PeriodRepository, PeriodResolver],
  exports: [PeriodService],
})
export class PeriodModule {}

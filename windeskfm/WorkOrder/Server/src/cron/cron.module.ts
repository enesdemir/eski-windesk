import {  Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { RepositoryEnums } from '../common/const/repository.enum';

import { CronRepository } from './cron.repository';

import { CronService } from './cron.service';

@Module({
  imports: [],
  controllers: [],
  providers: [
    CronService,

    {
      provide: RepositoryEnums.CRON,
      useClass: CronRepository,
    },
  ],
  exports: [CronService],
})
export class CronModule {}

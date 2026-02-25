import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { RepositoryEnums } from '../common/const/repository.enum';
import { BullModule } from '@nestjs/bull';

import { CronRepository } from './cron.repository';

import { CronService } from './cron.service';
import { CronController } from './cron.controller';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from 'src/users/users.module';
import { MetricModule } from 'src/metrics/metric.module';
import { RedisModule } from 'src/redis/redis.module';
import { OgmModule } from 'src/ogm/ogm.module';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { UtilsModule } from 'src/utils/utils.module';
import { forwardRef } from '@nestjs/common';

// Import single processor
import { CronJobsProcessor } from './cron-jobs.processor';

@Module({
  imports: [
    HttpModule,
    forwardRef(() => UsersModule),
    MetricModule,
    RedisModule,
    OgmModule,
    UtilsModule,
    // Register single Bull queue
    BullModule.registerQueue({ name: 'cron-jobs' }),
  ],
  controllers: [CronController],
  providers: [
    CronService,
    ConfigModule,
    
    // Single processor
    CronJobsProcessor,
   
    {
      provide: RepositoryEnums.CRON,
      useClass: CronRepository,
    },
    { provide: KeycloackUrlGenerator, useClass: KeycloackUrlGenerator },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    { provide: SearchStringRepository, useClass: SearchStringRepository },
    {
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },

  ],
  exports: [CronService, RepositoryEnums.CRON],
})
export class CronModule { }

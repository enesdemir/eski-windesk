import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { YYSController } from './yys.controller';
import { YYSService } from './yys.service';

import { InfraRepository } from './repositories/yys.repository';
import { YysListenerController } from './yys.listener/yys.listener';
import { ConfigService } from '@nestjs/config';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

@Module({
  imports: [HttpModule],
  controllers: [YYSController, YysListenerController],
  providers: [
    YYSService,
    {
      provide: RepositoryEnums.YYS,
      useClass: InfraRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    {
      provide: ConfigService,
      useClass: ConfigService,
    },
  ],
  exports: [YYSService],
})
export class YYSModule {}

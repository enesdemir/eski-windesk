import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { DmnService } from './dmn.service';
import { DmnController } from './dmn.controller';
import { DmnRepository } from './repositories/dmn.repository';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { OgmModule } from 'src/ogm/ogm.module';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [HttpModule, OgmModule, RedisModule],
  controllers: [DmnController],
  providers: [
    DmnService,
    {
      provide: RepositoryEnums.DMN,
      useClass: DmnRepository,
    },
    { provide: HttpRequestHandler, useClass: HttpRequestHandler },
    {
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },
  ],
  exports: [DmnService],
})
export class DmnModule {}

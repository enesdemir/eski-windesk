import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SiemensRepository } from './repositories/siemens.repository';
import { SiemensController } from './siemens.controller';
import { SiemensListenerController } from './siemens.listener';
import { SiemensService } from './siemens.service';
import { RedisModule } from 'src/redis/redis.module';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoSchemaEnum } from './dto/siemens.response.dto';
import { LogSchema } from 'src/sap/schemas/log.schema';
import { KeyValueSchema } from './schemas/key.value.schema';


@Module({
  imports: [HttpModule, RedisModule,  MongooseModule.forFeature([{ name: MongoSchemaEnum.LOG, schema: LogSchema },
     { name: MongoSchemaEnum.KEYVALUE, schema: KeyValueSchema}])],
  controllers: [SiemensController,SiemensListenerController],
  providers: [
    SiemensService,
    {
      provide: RepositoryEnums.SIEMENS,
      useClass: SiemensRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
})
export class SiemensModule {}

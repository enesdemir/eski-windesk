import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SapController } from './sap.controller';
import { SapService } from './sap.service';

import { SapRepository } from './repositories/sap.repository';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { CommonModule } from 'src/common_module/common.module';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SapListenerController } from './sap.listener';
import { MongooseModule } from '@nestjs/mongoose';
import { LogSchema } from './schemas/log.schema';
import { ConnectionEnums } from 'src/common/const/connection.enum';
import { MongoSchemaEnum } from './dto/sap.response.dto';
import { OgmModule } from 'src/ogm/ogm.module';
//import { SapResolver } from './sap.resolver';

@Module({
   imports: [HttpModule, CommonModule, OgmModule, MongooseModule.forFeature([{ name: MongoSchemaEnum.LOG, schema: LogSchema }])],
  controllers: [SapController,SapListenerController],
  providers: [
    SapService,
    //SapResolver,
    {
      provide: RepositoryEnums.SAP,
      useClass: SapRepository,
    },

    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    {
      provide: VirtualNodeHandler,
      useClass: VirtualNodeHandler,
    },
    {
      provide: SearchStringRepository,
      useClass: SearchStringRepository,
    },
  ],
})
export class SapModule {}

import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { BaseRepository } from 'src/common/baseRepository/base.repository';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CheckListsRepository } from './repositories/checklists.repository';
import { CheckListsResolver } from './resolvers/checklists.resolvers';
import { CheckListsService } from './services/checklists.service';
import { OgmModule } from 'src/ogm/ogm.module';
import { ConfigModule } from '@nestjs/config';
import { TaskModule } from 'src/task/task.module';

import { RedisModule } from 'src/redis/redis.module';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoSchemaEnum } from './dto/siemens.response.dto';

import { KeyValueSchema } from './schemas/key.value.schema';

@Module({
  imports: [HttpModule, ConfigModule, TaskModule,OgmModule, RedisModule,  MongooseModule.forFeature([{ name: MongoSchemaEnum.KEYVALUE, schema: KeyValueSchema }
  ])],
  controllers: [],
  providers: [

    CheckListsResolver,
    CheckListsService,
    {
      provide: RepositoryEnums.CHECK_LISTS,
      useClass: CheckListsRepository,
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
      provide: NodeRelationHandler,
      useClass: NodeRelationHandler,
    },
    {
      provide: SearchStringRepository,
      useClass: SearchStringRepository,
    },
    {
      provide: BaseRepository,
      useClass: BaseRepository,
    },
    {
      useClass: VirtualNodeCreator,
      provide: VirtualNodeCreator,
    },
  ],
  exports: [CheckListsService],
})
export class CheckListsModule {}

import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { TaskEntegratorController } from './controllers/task.entegrator.controller';

import { TaskEntegratorService } from './services/task.entegrator.service';
import { TaskEntegratorRepository } from './repositories/task.entegrator.repository';


@Module({
  imports: [HttpModule],
  controllers: [TaskEntegratorController],
  providers: [
    TaskEntegratorService,
    {
      provide: RepositoryEnums.SIEMENS,
      useClass: TaskEntegratorRepository,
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
export class TaskEntegratorModule { }

import { Module } from '@nestjs/common';
import { TaskTypeService } from './services/task-type.service';
import { TaskTypeController } from './controllers/task-type.controller';
import { TaskTypeRepository } from './repositories/task-type.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OgmModule } from 'src/ogm/ogm.module';
import { TaskTypeResolver } from './resolvers/task-type.resolver';

@Module({
  imports: [OgmModule],
  controllers: [TaskTypeController],
  providers: [
    TaskTypeResolver,
    TaskTypeService,
    {
      provide: RepositoryEnums.TASK_TYPE,
      useClass: TaskTypeRepository,
    },
  ],

  exports: [TaskTypeService],
})
export class TaskTypeModule {}

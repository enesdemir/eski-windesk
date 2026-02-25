import { Inject, Injectable } from '@nestjs/common';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkFlowInterface } from 'src/common/interface/workflow.interface';
import { CreateStateDto } from '../dto/create.state.dto';

import { CreateSiemensTaskDto, TypeGetDto } from '../dto/create.workflow.dto';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { TaskEntegratorInterface } from 'src/common/interface/task.entegrator';

@Injectable()
export class TaskEntegratorService {
  constructor(
    @Inject(RepositoryEnums.TASK_ENTEGRATOR)
    private readonly taskEntegratorRepository: TaskEntegratorInterface,
  ) {}

  async createIssueTask(createIssueTaskDto, header) {
    return await this.taskEntegratorRepository.createIssueTask(createIssueTaskDto, header);
  }

  async createFaultTask(createFaultTaskDto, header) {
    return await this.taskEntegratorRepository.createFaultTask(createFaultTaskDto, header);
  }
}

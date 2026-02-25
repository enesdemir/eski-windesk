import { Inject, Injectable } from '@nestjs/common';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateStateDto } from '../dto/create.state.dto';

import { CreateWorkFlowDto, TypeGetDto } from '../dto/create.workflow.dto';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { TaskEntegratorInterface } from 'src/common/interface/task.entegrator';
import { OtelMethodCounter, Span } from 'nestjs-otel';

@Injectable()
export class TaskEntegratorService {
  constructor(
    @Inject(RepositoryEnums.SIEMENS)
    private readonly taskEntegratorRepository: TaskEntegratorInterface,
  ) {}

  @Span('TaskEntegrator - createIssueTask')
  @OtelMethodCounter()
  async createIssueTask(createIssueTaskDto, header) {
    return await this.taskEntegratorRepository.createIssueTask(createIssueTaskDto, header);
  }

  @Span('TaskEntegrator - createFaultTask')
  @OtelMethodCounter()
  async createFaultTask(createFaultTaskDto, header) {
    return await this.taskEntegratorRepository.createFaultTask(createFaultTaskDto, header);
  }
}

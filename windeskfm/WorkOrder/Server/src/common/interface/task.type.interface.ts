import { TaskTypeModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { CreateTaskTypeDto } from 'src/task-type/dto/create-task-type.dto';
import { UpdateTaskTypeDto } from 'src/task-type/dto/update-task-type.dto';

export interface TaskTypeInterface {
  findAllTaskTypeProperties(headers): any;
  findAll(headers): any;
  create(createTaskTypeDto: CreateTaskTypeDto, headers): any;
  remove(id: number): any;
  addDecisionModelToTaskType(typeId: number, decisionModelId: number, headers): any;
}

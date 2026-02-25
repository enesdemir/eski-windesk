import { BaseTaskObject, BaseTaskObjectOgm } from 'src/common/baseobject/base.task.object';
import { CreateTaskInput, CreateTaskParamsInput, CreateTaskRelationsInCodeInput, CreateTaskRelationsInIdInput, CreateTaskRelationsOutInput, LocalDateTime, TaskPropsInput } from 'src/graphql/gql-types';
import { TaskOgm } from 'src/task/entities/task.entity';

export class MaintenanceMainEntity extends BaseTaskObjectOgm {
  name = 'MaintenancePlan';
  description: string;
  scopeType: string;
  //woCategory: string;
  startDate: LocalDateTime;
  endDate: LocalDateTime;
  tags: string[] = [];
}
export class WorkSpaceMaintenanceMainEntity extends BaseTaskObjectOgm {
  name = 'WorkSpaceMaintenanceMain';
}
export class WorkSpaceMaintenanceMainChecksEntity extends BaseTaskObjectOgm {
  name = 'Checks';
}

export class MaintenanceTaskEntity extends BaseTaskObjectOgm {}

export class MaintenanceScopeMainNodeEntity extends BaseTaskObjectOgm {
  name: string;
}
export class DocumentEntity extends BaseTaskObjectOgm {
  url: string;
  name: string;
}
export class TaskCreateEntity extends TaskOgm implements CreateTaskInput {
  createTaskParamsInput?: CreateTaskParamsInput;
  createTaskRelationsInIdInput?: CreateTaskRelationsInIdInput;
  createTaskRelationsInCodeInput?: CreateTaskRelationsInCodeInput;
  createTaskRelationsOutInput?: CreateTaskRelationsOutInput;
  taskPropsInput: TaskPropsInput;
}

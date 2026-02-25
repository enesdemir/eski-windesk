import { BaseTaskObject, BaseTaskObjectOgm } from 'src/common/baseobject/base.task.object';
import { CreateTaskInput, CreateTaskParamsInput, CreateTaskRelationsInCodeInput, CreateTaskRelationsInIdInput, CreateTaskRelationsOutInput, LocalDateTime, TaskPropsInput } from 'src/graphql/gql-types';
import { TaskOgm } from 'src/task/entities/task.entity';

export class SupportMainEntity extends BaseTaskObjectOgm{
  name = 'SupportPlan';
  description: string;
  scopeType: string;
  woCategory: string;
  startDate: LocalDateTime;
  endDate: LocalDateTime;
  tags: string[] = [];
}
export class WorkSpaceSupportMainEntity extends BaseTaskObjectOgm {
  name = 'WorkSpaceSupportMain';
}
export class WorkSpaceSupportMainChecksEntity extends BaseTaskObjectOgm {
  name = 'Checks';
}
export class SupportPreviewEntity extends BaseTaskObjectOgm {
  name = 'Support Preview';
}
export class SupportTaskEntity extends BaseTaskObjectOgm {}

export class SupportScopeMainNodeEntity extends BaseTaskObjectOgm {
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
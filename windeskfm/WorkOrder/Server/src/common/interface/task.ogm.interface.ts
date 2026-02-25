import { LazyLoadingByIdDto } from 'src/task/dto/lazy.loading.dto';
import { CreateNodeAndFormDto } from '../commonDto/create.node.form.dto';
import { IdDto, IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { IdentifierLabelPaginationDto } from '../commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from '../commonDto/identifier.label.search.dto';
import { LazyLoadingPathDto } from '../dto/lazy.loading.path.dto';
import { LazyLoadingPathIdDto } from '../dto/lazy.loading.path.id';
import { PaginationParams } from '../dto/pagination.query';
import { BufferedFile } from './file.model';
import { SearchTaskObject } from 'src/task/dto/search-task.dto';
import { ContainerInput, CreateTaskRelationsInCodeInput, CreateTaskRelationsInIdInput, CreateTaskRelationsOutInput, DeleteNodeFromTaskInput, RelOutInput, TaskPropsInput } from 'src/graphql/gql-types';
import { PriorityEnum } from '../const/classification.enum';




export interface TaskOGMInterface<T> {
  getTasksAndStateHistories(header, taskId: string)
  slaProcesses(header, taskId, stateId, inputStartDate?, inputEndDate?)  
  setSubSlaStartDate (header, taskId, stateId, subSlaId,  startDate?, endDate?)
  setSubSlaEndDate (header, taskId, stateId, subSlaId, startDate?, endDate?)
  getExpectedDateTimesWithMultiTaskStateSubSlaIds(header, taskStateSubSlaIds)
  getSubSlaOfState(header, taskId, stateId, startDate?, endDate?)
  setSubSlaRealTimeAndExpectedEndDateTime (header, taskId, subSlaId,subSlasStateStartTime: Date, subSlasStateEndTime: Date, stateId , inputStartDate?, inputEndDate?)
  getRealTime(header, taskI, subSlaId,subSlasStateStartTime: Date, subSlasStateEndTime: Date, stateI,inputStartDate?, inputEndDate?)
  
  getSubSlaExpectedTimeDurationAndCountFlag(header, taskI, stateI, extendedTime?:string, startDate?, endDate?)

  extendSubSlaTime(header, taskId, stateId, subSlaId, extendedTime);

  virtualNodeControlAndCreate(relOutInput:RelOutInput, header)
  create (realm,
    trustedPropsInput: TaskPropsInput,
    trustedRelInsInputCode: CreateTaskRelationsInCodeInput,
    trustedRelInsInputId: CreateTaskRelationsInIdInput,
    trustedRelOutsInput: CreateTaskRelationsOutInput,
    containersInput: ContainerInput,
    containerLabelLowerCase: String,
    taskTypeProperties,
    createTaskRelationsOutInput: CreateTaskRelationsOutInput,
    header: any
  )
  getWorkSpaceInfo(containerInput: ContainerInput, header)
  
  cancelIssue(data:any , header);

  changeUserGroupOfTask(header, params:IdentifierLabelDto);
  userVirtualNodeControlAndCreate(relOutInput: IdentifierLabelDto, header: any);
}

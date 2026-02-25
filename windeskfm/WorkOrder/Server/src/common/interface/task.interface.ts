import { LazyLoadingByIdDto } from 'src/task/dto/lazy.loading.dto';
import { CreateNodeAndFormDto } from '../commonDto/create.node.form.dto';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { IdentifierLabelPaginationDto } from '../commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from '../commonDto/identifier.label.search.dto';
import { LazyLoadingPathDto } from '../dto/lazy.loading.path.dto';
import { LazyLoadingPathIdDto } from '../dto/lazy.loading.path.id';
import { PaginationParams } from '../dto/pagination.query';
import { BufferedFile } from './file.model';
import { SearchTaskObject } from 'src/task/dto/search-task.dto';
import { DeleteNodeFromTaskInput } from 'src/graphql/gql-types';
import { PriorityEnum } from '../const/classification.enum';




export interface TaskInterface<T> {
  /**
   * Create method  for Repository
   */
  create(data: T | any, header): any;

  // DMN
  //createTaskByDecision(data: T | any, header): any;
  //getTaskDecision(): any;
  updateTaskDecision(data, header): any;
  //testTaskDecision(data, header): any;
  // DMN

  /**
   * Assigin Type to task method  for Repository
   */
  addTypeToTask(data: T | any, header): any;

  /**
   * Update method for Repository
   */
  update(data: T | any, header): any;

  addNodeToTask(data: T | any, header): any;

  /**
   * delete method for Repository
   */
  delete(id: string, header): any;

  /**
   * FindOneByRealm method for Repository
   */
  findAllByRealm(neo4jQuery: PaginationParams, header);

  /**
   * FindOneByRealm method for Repository
   */
  findAllByRealmAsTree(header);

  /**
   * FindOneById method for Repository
   */
  findOneById(id: string, header);

  findWithSearchString(header, neo4jQuery: PaginationParams, idLabelSearchString: IdentifierLabelSearchDto);

  findChildrenOfWorkSpaceAsTree(idLabel: IdentifierLabelDto, header);

  findLazyLoadingRoot(header);

  findTaskFirstLevelNodes(lazyLoadingByIdDto: LazyLoadingByIdDto, header);

  getPath(lazyLoadingPathIdDto: LazyLoadingPathIdDto, header);

  findTypeList(identifierLabelDto: IdentifierLabelDto, header);

  findTaskTypeAsTree(header);

  createTaskByTaskType(createNodeAndFormDto: CreateNodeAndFormDto, header);

  updateStatu(idLabel: IdentifierLabelDto, header);

  assignUserToTaskState(idLabels: IdentifierLabelDto, header);

  getTasksAndStatesCanBeAssignedToUser(header, workSpaceId: string, userId: string);

  getTaskCurrentState(workSpaceId: string, taskId: string, header);

  getTasksAndStatesWhichAssignedToUser(header, workSpaceId: string, userId: string);

  findTaskTypesRelatedWithWorkSpace(workSpaceId: string, neo4jQuery: PaginationParams, header);

  findAllTaskTypes(neo4jQuery: PaginationParams, header);

  getTasksAndStatesWhichAssignedToUserPagination(header, neo4jQuery: PaginationParams, workSpaceId: string);
  getTasksAndStatesCanBeAssignedToUserPagination(header, neo4jQuery: PaginationParams, workSpaceId: string);
  getTasksAndStatesCanBeApproveByCurrentUserPagination(header, neo4jQuery: PaginationParams, workSpaceId);

  getTaskById(header, neo4jQuery: PaginationParams, taskId: string);

  getTasksAndStateHistories(header, taskId: string);
  getAllTasksListAccordingToStateStatu(header, neo4jQuery: PaginationParams, stateStatu: string, workSpaceId: string);
  getAllContinueAndFinishedTasksListWithtLastState(
    header,
    neo4jQuery: PaginationParams,
    lastStateStatu: string,
    workSpaceId: string,
  );
  getStatistics(header, neo4jQuery: PaginationParams);

  addFiles(taskId: string, taskKey: string, files: any, header);

  getTasksAndStatesCanBeAssignedToUserPaginationWithSearchString(
    header,
    neo4jQuery: PaginationParams,
    workSpaceId: string,
    searchString: string,
  );
  getTasksAndStatesWhichAssignedToUserPaginationWithSearchString(
    header,
    neo4jQuery: PaginationParams,
    workSpaceId: string,
    searchString: string,
  );

  getAllContinueAndFinishedTasksListWithtLastStateWithSearchString(
    header,
    neo4jQuery: PaginationParams,
    lastStateStatu: string,
    workSpaceId: string,
    searchString: string,
  );

  getAllContinueAndFinishedTasksListWithtLastStateWithRelations(
    header,
    neo4jQuery: PaginationParams,
    lastStateStatu: string,
    workSpaceId: string,
    relations: SearchTaskObject[],
  );

  findOneDmnByDmnId(dmnId: string, header);

  createDecisionForNeo4j(data, header);

  createTaskByDecisionV2(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header);

  deleteNodeFromTask(deleteNodeFromTaskInput: [DeleteNodeFromTaskInput], header);

  checkUserRoles(data: any, header);

  addDocumentsImages(nodeData: any, files: any, header);

  getTasksAndStatesWhichAssignedToUserPaginationWithPriority(
    header,
    neo4jQuery: PaginationParams,
    priority: PriorityEnum,
    workSpaceId: string,
  );
  getTasksAndStatesCanBeAssignedToUserPaginationWithPriority(
    header,
    neo4jQuery: PaginationParams,
    workSpaceId,
    priority: PriorityEnum,
  );
  getTasksAndStatesCanBeApproveByCurrentUserPaginationWithPriority(header, neo4jQuery: PaginationParams, workSpaceId,priority:PriorityEnum);
  findOneThinById(id, header);

  // getSubSlaExpectedTimeDurationAndCountFlag(header, taskI, stateI)
}


export interface TaskInterfaceV2<T> {

  update(data: T | any, header): any;

  addNodeToTask(data: T | any, header): any;

  addNodeToSubTask(dataAll: any[], header): any;

  updateStatu(idLabel: IdentifierLabelDto, header);

  assignUserToTaskState(idLabels: IdentifierLabelDto, header);


  addFiles(taskId: string, taskKey: string, files: any, header);

  faultTaskWareHouseAndUserInventoryProcesses(taskId, header, labels?);

  materialTaskWareHouseAndUserInventoryProcesses(taskId: string, header)

  approve(
    taskId: string,
    stId: string,
    userId: string,
    taskCurrentState,
    nextStates,
    hasNextState,
    taskCurrentStateApproverGroups,
    taskCurrentStateUser,
    header,
    selectedUserGroupId: string,

    description?: string,
    otherSystemTaskInfo?
  ),

  materialTaskReserveCancel(taskId: string, header);

  // sendCloseTaskNodification(taskId: string, stateId: string,  header);
  createTaskByDecisionV3Array(dmnObject: { dmnId: string; dmnValue: string }, createData: any, header)

  getWorkSpaceByTaskId(header, taskId)
  reCalculateSla(header, taskId: string, newSlaId?: string)

  finishedTaskSlaCalculation(header, taskId);

  assignOtherUserTaskStateOnADifferentUserByAGroupUser(idLabels: IdentifierLabelDto, header);

  sendStateToGroup(taskIdStateId, header) ;

  checkGroupList(header,taskId, stId)
}

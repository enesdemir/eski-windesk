/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { IdentifierLabelSearchDto } from 'src/common/commonDto/identifier.label.search.dto';
import { Task } from '../../entities/task.entity';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { TaskTypeDto } from '../../dto/task.type.create.dto';
import { LazyLoadingByIdDto } from '../../dto/lazy.loading.dto';
import { LazyLoadingPathIdDto } from 'src/common/dto/lazy.loading.path.id';
import { CreateNodeAndFormDto } from 'src/common/commonDto/create.node.form.dto';
import { IdentifierLabelVariableNameValueDto} from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { SearchTaskObject } from '../../dto/search-task.dto';
import { TaskMobileInterface } from 'src/common/interface/task.mobile.interface';
import { DeleteNodeFromTaskInput } from 'src/graphql/gql-types';
import { PriorityEnum } from 'src/common/const/classification.enum';
import { Neo4jService} from '@signumtte/sgnm-neo4j/dist';

import { OrganizationService } from 'src/organization/create-subtree/organization.service';
import * as moment from 'moment';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ClassificationService } from 'src/classification/classification.service';
import { FileUploadDto } from '../../dto/create-task.dto';
import { TaskRepository } from 'src/task/repositories/V1/task.repository';

@Injectable()
export class TaskService {
  /**
   * Get taskRepository instance from BaseInterfaceRepository
   * @param {TaskInterface} TaskInterface
   */
  constructor(
    @Inject(RepositoryEnums.TASK)
    private readonly taskRepository: TaskRepository,
    @Inject(RepositoryEnums.TASK_MOBILE)
    private readonly taskMobileRepository: TaskMobileInterface<Task>,

  ) {

  }

  async create(createData: Object, header) {
    return await this.taskRepository.create(createData, header);
  }

  async updateTaskDecision(data, header) {
    return await this.taskRepository.updateTaskDecision(data, header);
  }

  async addTypeToTask(taskTypeDto: TaskTypeDto, header) {
    return await this.taskRepository.addTypeToTask(taskTypeDto, header);
  }

 
  async delete(id: string, header) {
    return await this.taskRepository.delete(id, header);
  }


  async findAllByRealm(neo4jQuery: PaginationParams, header: string) {
    return await this.taskRepository.findAllByRealm(neo4jQuery, header);
  }



  async findAllByRealmAsTree(header: string) {
    return await this.taskRepository.findAllByRealmAsTree(header);
  }

  async findOneById(id: string, header) {
    return await this.taskRepository.findOneById(id, header);
  }

  async findOneThinById(id: string, header) {
    return await this.taskRepository.findOneThinById(id, header);
  }

 

  async findChildrenOfWorkSpaceAsTree(idLabel: IdentifierLabelDto, header) {
    return await this.taskRepository.findChildrenOfWorkSpaceAsTree(idLabel, header);
  }


  async findLazyLoadingRoot(header) {
    return await this.taskRepository.findLazyLoadingRoot(header);
  }


  async findTaskFirstLevelNodes(lazyLoadingByIdDto: LazyLoadingByIdDto, header) {
    return await this.taskRepository.findTaskFirstLevelNodes(lazyLoadingByIdDto, header);
  }


  async getPath(lazyLoadingPathIdDto: LazyLoadingPathIdDto, header) {
    return await this.taskRepository.getPath(lazyLoadingPathIdDto, header);
  }


  async findTypeList(identifierLabelDto: IdentifierLabelDto, header) {
    return await this.taskRepository.findTypeList(identifierLabelDto, header);
  }


  async findTaskTypeAsTree(header) {
    return await this.taskRepository.findTaskTypeAsTree(header);
  }


  async createTaskByTaskType(createNodeAndFormDto: CreateNodeAndFormDto, header) {
    return await this.taskRepository.createTaskByTaskType(createNodeAndFormDto, header);
  }


  async findWithSearchString(header, neo4jQuery: PaginationParams, idLabelSearchString: IdentifierLabelSearchDto) {
    return await this.taskRepository.findWithSearchString(header, neo4jQuery, idLabelSearchString);
  }


  


  async getTasksAndStatesCanBeAssignedToUser(header, workSpaceId: string, userId: string) {
    return await this.taskRepository.getTasksAndStatesCanBeAssignedToUser(header, workSpaceId, userId);
  }


  async getTaskCurrentState(workSpaceId: string, taskId: string, header) {
    return await this.taskRepository.getTaskCurrentState(workSpaceId, taskId, header);
  }


  async getTasksAndStatesWhichAssignedToUser(header, workSpaceId: string, userId: string) {
    return await this.taskRepository.getTasksAndStatesWhichAssignedToUser(header, workSpaceId, userId);
  }


  async findTaskTypesRelatedWithWorkSpace(workSpaceId: string, neo4jQuery: PaginationParams, header) {
    return await this.taskRepository.findTaskTypesRelatedWithWorkSpace(workSpaceId, neo4jQuery, header);
  }


  async findAllTaskTypes(neo4jQuery: PaginationParams, header) {
    return await this.taskRepository.findAllTaskTypes(neo4jQuery, header);
  }


  async getTasksAndStatesWhichAssignedToUserPagination(header, neo4jQuery, workSpaceId: string) {
    return await this.taskRepository.getTasksAndStatesWhichAssignedToUserPagination(header, neo4jQuery, workSpaceId);
  }

  //mobil

  async getTasksByRequestType(header, neo4jQuery, workSpaceId: string, requestTypeId: string) {
    return await this.taskMobileRepository.getTasksByRequestType(header, neo4jQuery, workSpaceId, requestTypeId);
  }

  // mobil

  async getEffortsByTaskId(header, taskId) {
    return await this.taskMobileRepository.getEffortsByTaskId(header, taskId);
  }

  // mobil

  async getSparesByTaskId(header, taskId) {
    return await this.taskMobileRepository.getSparesByTaskId(header, taskId);
  }

  // mobil

  async getMaterialRequestByTaskId(header, taskId) {
    return await this.taskMobileRepository.getMaterialRequestByTaskId(header, taskId);
  }

  // mobil

  async getMaterialDeliveredByTaskId(header, taskId) {
    return await this.taskMobileRepository.getMaterialDeliveredByTaskId(header, taskId);
  }

  // mobil

  async getDocumentsByTaskId(header, taskId) {
    return await this.taskMobileRepository.getDocumentsByTaskId(header, taskId);
  }


  async getTasksAndStatesCanBeAssignedToUserPagination(header, neo4jQuery, workSpaceId: string) {
    return await this.taskRepository.getTasksAndStatesCanBeAssignedToUserPagination(header, neo4jQuery, workSpaceId);
  }


  async getTasksAndStatesCanBeApproveByCurrentUserPagination(header, neo4jQuery, workSpaceId) {
    return await this.taskRepository.getTasksAndStatesCanBeApproveByCurrentUserPagination(
      header,
      neo4jQuery,
      workSpaceId,
    );
  }


  async getTasksAndStateHistories(header, taskId: string) {
    return await this.taskRepository.getTasksAndStateHistories(header, taskId);
  }


  async getAllTasksListAccordingToStateStatu(header, neo4jQuery: PaginationParams, stateStatu: string, workSpaceId: string) {
    return await this.taskRepository.getAllTasksListAccordingToStateStatu(header, neo4jQuery, stateStatu, workSpaceId);
  }


  async getAllContinueAndFinishedTasksListWithtLastState(header, neo4jQuery: PaginationParams, lastStateStatu: string, workSpaceId: string) {
    return await this.taskRepository.getAllContinueAndFinishedTasksListWithtLastState(header, neo4jQuery, lastStateStatu, workSpaceId);
  }


  async getStatistics(header, neo4jQuery: PaginationParams) {
    return await this.taskRepository.getStatistics(header, neo4jQuery);
  }


  async getTasksAndStatesCanBeAssignedToUserPaginationWithSearchString(
    header,
    neo4jQuery: PaginationParams,
    workSpaceId: string,
    searchString: string,
  ) {
    return await this.taskRepository.getTasksAndStatesCanBeAssignedToUserPaginationWithSearchString(
      header,
      neo4jQuery,
      workSpaceId,
      searchString,
    );
  }


  async getTasksAndStatesWhichAssignedToUserPaginationWithSearchString(
    header,
    neo4jQuery: PaginationParams,
    searchString: string,
    workSpaceId: string,
  ) {
    return await this.taskRepository.getTasksAndStatesWhichAssignedToUserPaginationWithSearchString(
      header,
      neo4jQuery,
      searchString,
      workSpaceId,
    );
  }


  async getAllContinueAndFinishedTasksListWithtLastStateWithSearchString(header, neo4jQuery: PaginationParams, lastStateStatu: string, searchString: string, workSpaceId: string) {
    return await this.taskRepository.getAllContinueAndFinishedTasksListWithtLastStateWithSearchString(header, neo4jQuery, lastStateStatu, workSpaceId, searchString);
  }


  async getAllContinueAndFinishedTasksListWithtLastStateWithRelations(header, neo4jQuery: PaginationParams, lastStateStatu: string, workSpaceId: string, relations: SearchTaskObject[]) {
    return await this.taskRepository.getAllContinueAndFinishedTasksListWithtLastStateWithRelations(header, neo4jQuery, lastStateStatu, workSpaceId, relations);
  }


  async findOneDmnByDmnId(dmnId: string, header) {
    return await this.taskRepository.findOneDmnByDmnId(dmnId, header);
  }


  async createDecisionForNeo4j(data, header) {
    return await this.taskRepository.createDecisionForNeo4j(data, header);
  }


  async getTaskById(header, neo4jQuery: PaginationParams, taskId: string) {
    return await this.taskRepository.getTaskById(header, neo4jQuery, taskId);
  }


  async deleteNodeFromTask(deleteNodeFromTaskInput: [DeleteNodeFromTaskInput], header) {
    return await this.taskRepository.deleteNodeFromTask(deleteNodeFromTaskInput, header);
  }


  async checkUserRoles(data, header) {
    return await this.taskRepository.checkUserRoles(data, header);
  }


  async addDocumentsImages(body, files, header) {
    return await this.taskRepository.addDocumentsImages(body, files, header);
  }



  async getTasksAndStatesWhichAssignedToUserPaginationWithPriority(header, neo4jQuery: PaginationParams, priority: PriorityEnum, workSpaceId: string) {
    return await this.taskRepository.getTasksAndStatesWhichAssignedToUserPaginationWithPriority(header, neo4jQuery, priority, workSpaceId)
  }



  async getTasksAndStatesCanBeAssignedToUserPaginationWithPriority(
    header,
    neo4jQuery: PaginationParams,
    workSpaceId,
    priority: PriorityEnum,
  ) {
    return await this.taskRepository.getTasksAndStatesCanBeAssignedToUserPaginationWithPriority(header, neo4jQuery, workSpaceId, priority);
  }

  async faultTaskWareHouseAndUserInventoryProcesses(taskId, header, labels?) {
    if (labels) {
      return await this.taskRepository.faultTaskWareHouseAndUserInventoryProcesses(taskId, header, labels);
    }
    return await this.taskRepository.faultTaskWareHouseAndUserInventoryProcesses(taskId, header);
  };

  async getTasksAndStatesCanBeApproveByCurrentUserPaginationWithPriority(header, neo4jQuery: PaginationParams, workSpaceId, priority: PriorityEnum) {
    return await this.taskRepository.getTasksAndStatesCanBeApproveByCurrentUserPaginationWithPriority(header, neo4jQuery, workSpaceId, priority);
  }

  async getUserInfo(usr: string, header) {
    return await this.taskRepository.getUserInfo(usr, header);
  }

  ///////////////////////  V2 ye geçildi  ////////////////////////////////
  
  async update(data: IdentifierLabelVariableNameValueDto[] | any, header) {
    return await this.taskRepository.update(data, header);
  }

  async addNodeToTask(data: IdentifierLabelVariableNameValueDto[], header) {
    return await this.taskRepository.addNodeToTask(data, header);
  }

  async addNodeToSubTask(data, header) {
    return await this.taskRepository.addNodeToSubTask(data, header);
  }


async updateStatu(idLabel: IdentifierLabelDto, header) {
    return await this.taskRepository.updateStatu(idLabel, header);
  }


  async assignUserToTaskState(idLabels: IdentifierLabelDto, header) {
    return await this.taskRepository.assignUserToTaskState(idLabels, header);
  }
  
  async addFiles(taskId: string, taskKey: string, files: FileUploadDto, header) {
    return await this.taskRepository.addFiles(taskId, taskKey, files, header);
  }

}

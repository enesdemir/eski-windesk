import { Inject, Injectable } from '@nestjs/common';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkFlowInterface } from 'src/common/interface/workflow.interface';
import { ApproverDto, CreateStateDto } from '../dto/create.state.dto';

import { CreateWorkFlowDto, TypeGetDto } from '../dto/create.workflow.dto';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { CreateWorkFlowInput } from 'src/graphql/gql-types';

import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { WorkFlowRepository } from '../repositories/workflow.repository';

@Injectable()
export class WorkFlowService {
  constructor(
    @Inject(RepositoryEnums.WORKFLOWS)
    private readonly workflowRepository: WorkFlowRepository,
  ) {}

  // async createWorkFlow(createWorkFlowDto: CreateWorkFlowDto, header) {
  //   return await this.workflowRepository.createWorkFlow(createWorkFlowDto, header);
  // }

  // async  updateOneWorkspaceWorkFlow(workspaceId,workFlowId,updateWorkFlowDto,header) {
  //   return await this.workflowRepository.updateOneWorkspaceWorkFlow(workspaceId,workFlowId,updateWorkFlowDto,header);
  // }

  async createWorkFlow(createWorkFlowInput: CreateWorkFlowInput, header) {
    return await this.workflowRepository.createWorkFlow(createWorkFlowInput, header);
  }

   async createStateInRoot(stateDto: IdentifierLabelDto, header: any) {
    return await this.workflowRepository.createStateInRoot(stateDto, header);
  }

  async updateOneWorkspaceWorkFlow(workspaceId, workFlowId, updateWorkFlowInput, header) {
    return await this.workflowRepository.updateOneWorkspaceWorkFlow(
      workspaceId,
      workFlowId,
      updateWorkFlowInput,
      header,
    );
  }

  async updateOneWorkspaceWorkFlowState(workspaceId, workFlowId, stateId, updateStateDto, header) {
    return await this.workflowRepository.updateOneWorkspaceWorkFlowState(
      workspaceId,
      workFlowId,
      stateId,
      updateStateDto,
      header,
    );
  }

  async addApproverForNextStates(addApproverForNextStatesDto: ApproverDto, header) {
    return await this.workflowRepository.addApproverForNextStates(addApproverForNextStatesDto, header);
  }

  async createState(createStateDto: CreateStateDto, header) {
    return await this.workflowRepository.createState(createStateDto, header);
  }

  async findOneNodeById(id: string, header) {
    return await this.workflowRepository.findOneNodeById(id, header);
  }

  async findStateNextApprovers(id: string, nextStateId, header) {
    return await this.workflowRepository.findStateNextApprovers(id, nextStateId, header);
  }

  deleteOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header) {
    return this.workflowRepository.deleteOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);
  }

  findOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header) {
    return this.workflowRepository.findOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);
  }

  deleteOneWorkspaceWorkFlow(workSpaceId, workFlowId, header) {
    return this.workflowRepository.deleteOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);
  }

  findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header) {
    return this.workflowRepository.findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);
  }

  findOneWorkspaceWorkFlowsOnlyStates(workSpaceId, workFlowId, type, header) {
    return this.workflowRepository.findOneWorkspaceWorkFlowStates(workSpaceId, workFlowId, type, header);
  }

  findOneWorkspaceWorkFlows(workSpaceId, taskType, header, neo4jQuery) {
    return this.workflowRepository.findOneWorkspaceWorkFlows(workSpaceId, taskType, header, neo4jQuery);
  }

  findOneWorkspaceWorkFlowsTotalCount(workSpaceId, header) {
    return this.workflowRepository.findOneWorkspaceWorkFlowsTotalCount(workSpaceId, header);
  }

  findWithSearchString(header, neo4jQuery, searchString) {
    return this.workflowRepository.findWithSearchString(header, neo4jQuery, searchString);
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.workflowRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.workflowRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.workflowRepository.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    searchedStringTotalCount,
  ) {
    return this.workflowRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.workflowRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }
  // async multipleGet(data:TypeGetDto,header){
  //   return await this.workflowRepository.multipleGet(data,header);
  // }

  // async getExternalNodeById(id:string,header){
  //   return await this.workflowRepository.getExternalNodeById(id,header);
  // }

  async findWithSearchStringAndWorkSpaceId(header, neo4jQuery: PaginationParams, searchString, id: string) {
    return await this.workflowRepository.findWithSearchStringAndWorkSpaceId(header, neo4jQuery, searchString, id);
  }

  async findWithSearchStringAndWorkSpaceIdTotalCount(header, searchString: string, id: string) {
    return await this.workflowRepository.findWithSearchStringAndWorkSpaceIdTotalCount(header, searchString, id);
  }

  async findWithSearchStringByColumnAndWorkSpaceId(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType,
    id: string,
  ) {
    return await this.workflowRepository.findWithSearchStringByColumnAndWorkSpaceId(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      id,
    );
  }

  async findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    id: string,
  ) {
    return await this.workflowRepository.findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
      id,
    );
  }

  async findAllWorkFlows(neo4jQuery: PaginationParams, header) {
    return await this.workflowRepository.findAllWorkFlows(neo4jQuery, header);
  }

  //////////////////////  OGM /////////////////////////////////////77
  async getNextStates(header, stateId) {
    try {
      let { realm, language, user } = header;

      const stateNodes = await this.workflowRepository.workSpaceWorkFlowStateModel.find({
        selectionSet: `
      { 
        name
        id
        nextStateStatesConnection(where : {edge: {isDeleted:false, isCanceled:false}, node: {isDeleted:false, isCanceled:false}}) {
          edges {
            node {
              name
              id
            }
          }
         
       }
      }
      `,
        where: {
          id: +stateId,
          isDeleted: false,
          isCanceled: false,
        },
      });

      return stateNodes[0]?.nextStateStatesConnection?.edges;
    } catch (e) {
      throw e;
    }
  }
  async isBlockedState(header, stateId, slaId) {
    try {
      let { realm, language, user } = header;

      const isBlockedState = await this.workflowRepository.workSpaceWorkFlowStateModel.find({
        selectionSet: `
      { 
        name
         id
        slasOfblockStateConnection(where: {edge: {isDeleted:false, isCanceled:false}, 
        node: {isActive:true, isDeleted:false, isCanceled:false, id: ${+slaId}}}) {
          edges {
            node {
              id
              name
            }
        }  
     
    }
      }
      `,
        where: {
          id: +stateId,
          isDeleted: false,
          isCanceled: false,
        },
      });

      if (isBlockedState?.[0]?.slasOfblockStateConnection?.edges?.length > 0) {
        return true;
      }
      return false;
    } catch (e) {
      throw e;
    }
  }

  async perviousState(header, stateId) {
    try {
      let { realm, language, user } = header;

      const perviousState = await this.workflowRepository.workSpaceWorkFlowStateModel.find({
        selectionSet: `
      {
         statesNextState {
          id
    }
      }
      `,
        where: {
          id: +stateId,
          isDeleted: false,
          isCanceled: false,
        },
      });

      if (perviousState?.length > 0) {
        return perviousState[0]?.id;
      }
      return false;
    } catch (e) {
      throw e;
    }
  }

  async findAllGroupsOfWorkflows(id: number, groupRequired: boolean) {
    return await this.workflowRepository.findAllGroupsOfWorkflows(id, groupRequired);
  }

  async findAllStatesOfWorkflows(id: number) {
    return await this.workflowRepository.findAllStatesOfWorkflows(id);
  }

  async findAllStatesOfWorkSpace(id: number) {
    return await this.workflowRepository.findAllStatesOfWorkSpace(id);
  }
}

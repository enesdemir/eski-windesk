import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { TypeGetDto } from 'src/workflow/dto/create.workflow.dto';

import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { PaginationParams } from '../dto/pagination.query';
import { GeciciInterface } from './gecici.interface';

export interface WorkFlowInterface<T> {
  addApproverForNextStates(addApproverForNextStatesDto, header);
  createState(createStateDto, header);
  createStateInRoot(stateDto: IdentifierLabelDto, header: any);
  createWorkFlow(createWorkFlowDto, header);
  findOneWorkspaceWorkFlows(workspaceId, taskType, header, neo4jQuery): any;
  findOneWorkspaceWorkFlowsTotalCount(workSpaceId, header): any;
  findOneWorkspaceWorkFlow(workSpaceId, workFlowId, header): any;
  findOneWorkspaceWorkFlowStates(workSpaceId, workFlowId, type, header): any;
  findOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);
  deleteOneWorkspaceWorkFlow(workSpaceId, workFlowId, header);
  deleteOneWorkspaceWorkFlowState(workSpaceId, workFlowId, stateId, header);
  updateOneWorkspaceWorkFlow(workspaceId, workFlowId, updateWorkFlowDto, header);
  updateOneWorkspaceWorkFlowState(workspaceId, workFlowId, stateId, updateStateDto, header);
  findWithSearchString(header, neo4jQuery: PaginationParams, searchString: string): any;
  findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringTotalCount(header, searchString: string): any;
  findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  findOneNodeById(id: string, header): any;
  findStateNextApprovers(id, nextStateId, header);
  // multipleGet(data:TypeGetDto,header)
  //getExternalNodeById(id: string, header): any;

  findWithSearchStringAndWorkSpaceId(header, neo4jQuery: PaginationParams, searchString, id: string);
  findWithSearchStringAndWorkSpaceIdTotalCount(header, searchString: string, id: string);
  findWithSearchStringByColumnAndWorkSpaceId(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType,
    id: string,
  );

  findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    id: string,
  );
  findAllWorkFlows(header, neo4jQuery: PaginationParams);
}

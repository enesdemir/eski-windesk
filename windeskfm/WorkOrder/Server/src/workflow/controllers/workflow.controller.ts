import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, Query } from '@nestjs/common';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { WorkFlowService } from '../services/workflow.service';
import { CreateWorkFlowDto, TaskTypeEnum, TypeGetDto } from '../dto/create.workflow.dto';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { ApproverDto, CreateStateDto, stateGetTypeEnum } from '../dto/create.state.dto';
import { UpdateStateDto } from '../dto/updatestate.dto';
import { PathEnums } from 'src/common/const/path.enum';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('workflows')
@ApiBearerAuth('JWT-auth')
@Controller('workflows')
export class WorkFlowController {
  constructor(private readonly workflowService: WorkFlowService) {}

   
  @ApiBody({
    type: CreateWorkFlowDto,
    description: 'create  Service ',
  })
  @Roles({ roles: [SubRoles.CreateWorkspace] })
  @Post('workspace/workflow')
  create(@Body() createWorkflowDto: CreateWorkFlowDto, @Headers() header) {
    return this.workflowService.createWorkFlow(createWorkflowDto, header);
  }

   
  @ApiBody({
    type: CreateStateDto,
    description: 'create  Service ',
  })
  @Roles({ roles: [SubRoles.CreateWorkspace] })
  @Post('workspace/workflow/state')
  createState(@Body() createStateDto: CreateStateDto, @Headers() header) {
    return this.workflowService.createState(createStateDto, header);
  }

   
  @ApiBody({
    type: ApproverDto,
    description: 'approver dto ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('workspace/workflow/state/approver')
  addApproverForNextStates(@Body() addApproverDto: ApproverDto, @Headers() header) {
    return this.workflowService.addApproverForNextStates(addApproverDto, header);
  }
   
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workflow')
  //@Unprotected()
   
  @NoCache()
  findAllWorkFlows(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.workflowService.findAllWorkFlows(neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workspace/:workspaceId')
  //@Unprotected()
  @ApiQuery({
    name:'taskType',
    enum:TaskTypeEnum,
    
  })

   
  @NoCache()
  findOneWorkspaceWorkFlows(
    @Param('workspaceId') workspaceId: string,
    @Query('taskType') taskType: TaskTypeEnum=TaskTypeEnum.ALL,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.workflowService.findOneWorkspaceWorkFlows(workspaceId,taskType, header, neo4jQuery);
  }


  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Patch('workspace/:workspaceId/workflow/:workflowId')
  //@Unprotected()
   
  @NoCache()
  updateOneWorkspaceWorkFlow(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Body() updateWorkFlowDto: UpdateWorkFlowDto,
    @Headers() header,
  ) {
    return this.workflowService.updateOneWorkspaceWorkFlow(workspaceId, workFlowId, updateWorkFlowDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Patch('workspace/:workspaceId/workflow/:workflowId/state/:stateId')
  //@Unprotected()
   
  @NoCache()
  updateOneWorkspaceWorkFlowState(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Param('stateId') stateId: string,
    @Body() updateStateDto: UpdateStateDto,
    @Headers() header,
  ) {
    return this.workflowService.updateOneWorkspaceWorkFlowState(
      workspaceId,
      workFlowId,
      stateId,
      updateStateDto,
      header,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workspace/:workspaceId/totalCount')
  //@Unprotected()
   
  @NoCache()
  findOneWorkspaceWorkFlowsTotalCount(@Param('workspaceId') workspaceId: string, @Headers() header) {
    return this.workflowService.findOneWorkspaceWorkFlowsTotalCount(workspaceId, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workspace/:workspaceId/workflow/:workflowId')
  //@Unprotected()
   
  @NoCache()
  findOneWorkspaceWorkFlow(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Headers() header,
  ) {
    return this.workflowService.findOneWorkspaceWorkFlow(workspaceId, workFlowId, header);
  }

  @Roles({ roles: [SubRoles.DeleteWorkspace] })
  @Delete('workspace/:workspaceId/workflow/:workflowId')
  //@Unprotected()
   
  @NoCache()
  DeleteOneWorkspaceWorkFlow(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Headers() header,
  ) {
    return this.workflowService.deleteOneWorkspaceWorkFlow(workspaceId, workFlowId, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workspace/:workspaceId/workflow/:workflowId/state/:stateId')
  //@Unprotected()
   
  @NoCache()
  findOneWorkspaceWorkFlowState(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Param('stateId') stateId: string,
    @Headers() header,
  ) {
    return this.workflowService.findOneWorkspaceWorkFlowState(workspaceId, workFlowId, stateId, header);
  }

  @Roles({ roles: [SubRoles.DeleteWorkspace] }) 
  @Delete('workspace/:workspaceId/workflow/:workflowId/state/:stateId')
  //@Unprotected()
   
  @NoCache()
  deleteOneWorkspaceWorkFlowState(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Param('stateId') stateId: string,
    @Headers() header,
  ) {
    return this.workflowService.deleteOneWorkspaceWorkFlowState(workspaceId, workFlowId, stateId, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('workspace/:workspaceId/workflow/:workflowId/states/:type')
  @ApiParam({ name: 'type', enumName: 'type', enum: stateGetTypeEnum })
  //@Unprotected()
   
  @NoCache()
  findOneWorkspaceWorkFlowsOnlyStates(
    @Param('workspaceId') workspaceId: string,
    @Param('workflowId') workFlowId: string,
    @Param('type') type: PathEnums,
    @Headers() header,
  ) {
    return this.workflowService.findOneWorkspaceWorkFlowsOnlyStates(workspaceId, workFlowId, type, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search')
  //@Unprotected()
   
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.workflowService.findWithSearchString(header, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.workflowService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.workflowService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnOrderSearchedString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.workflowService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.workflowService.findWithSearchStringTotalCount(header, searchString);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCount(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.workflowService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  // @Get('/getExternalNodeById/:typeId')
  // //@Unprotected()
  //  
  // @NoCache()
  // getExternalNodeById(@Headers() header, @Param('typeId') typeId: string) {
  //   return this.workflowService.getExternalNodeById(typeId, header);
  // }

  @Roles({ roles: [SubRoles.ReadWorkspace] }) 
  @Get('/state/approver/:id/:nextStateId')
  @NoCache()
  findStateNextApprovers(@Param('id') id: string, @Param('nextStateId') nextStateId: string, @Headers() header) {
    return this.workflowService.findStateNextApprovers(id, nextStateId, header);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/special/search/:workspaceId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringAndWorkSpaceId(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Param('workspaceId') id: string,
  ) {
    return this.workflowService.findWithSearchStringAndWorkSpaceId(header, neo4jQuery, searchString, id);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('special/search/totalCount/:workspaceId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringAndWorkSpaceIdTotalCount(
    @Headers() header,
    @Query('searchString') searchString: string,
    @Param('workspaceId') id: string,
  ) {
    return this.workflowService.findWithSearchStringAndWorkSpaceIdTotalCount(header, searchString, id);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('special/searchByColumn/:workspaceId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnAndWorkSpaceId(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Param('workspaceId') id: string,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.workflowService.findWithSearchStringByColumnAndWorkSpaceId(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      id,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('special/searchByColumn/totalCount/:workspaceId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
    @Headers() header,
    @Query() searchParams: SearchParams,
    @Param('workspaceId') id: string,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.workflowService.findWithSearchStringByColumnAndWorkSpaceIdTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
      id,
    );
  }


  @Post('workflow/state/groups')
  @Unprotected()
  @NoCache()
  findAllGroupsOfWorkflows(@Body('id') id:number, @Body('groupRequired') groupRequired:boolean) {
    return this.workflowService.findAllGroupsOfWorkflows(id, groupRequired );
  }

  @Post('workflow/states')
  @Unprotected()
  @NoCache()
  findAllStatesOfWorkflows(@Body('id') id:number) {
    return this.workflowService.findAllStatesOfWorkflows(id);
  }

}

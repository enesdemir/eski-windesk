import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Headers,
  Query,
  UseInterceptors,
  Version,
  Patch,
  UploadedFiles,

} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { NoCache } from '@signumtte/ifmcommon';


import { PaginationParams } from 'src/common/dto/pagination.query';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';

import { IdentifierLabelDto} from 'src/common/commonDto/identifier.label.dto';


import { IdentifierLabelPaginationDto } from 'src/common/commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from 'src/common/commonDto/identifier.label.search.dto';
import { CreateTaskDto, FileUploadDto, FileUploadDtoV2 } from '../../dto/create-task.dto';
import { TaskService } from '../../service/V1/task.service';
import { UpdateTaskDto } from '../../dto/update-task.dto';
import { TaskTypeDto } from '../../dto/task.type.create.dto';
import { CreateNodeAndFormDto } from 'src/common/commonDto/create.node.form.dto';
import { IdentifierLabelVariableNameValueDto, IdentifierLabelVariableNameValueDtoArray } from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { SearchTaskDto, SearchTaskObject } from '../../dto/search-task.dto';
import { UserCheckDto } from '../../dto/check-user-role.dto';
import { DeleteNodeFromTaskInput } from 'src/graphql/gql-types';
import {  DeleteNodeFromTaskInputDto } from '../../dto/delete-node-from-task.dto';
import { PriorityEnum } from 'src/common/const/classification.enum';
import { SubRoles } from 'src/common/const/roles.enum';


@ApiTags('task')
@ApiBearerAuth('JWT-auth')
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

   
  @ApiBody({
    type: CreateTaskDto,
    description: 'create  Task ',
  })
  @Version('1')
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post()
  create(@AuthenticatedUser() user ,@Body() createTaskDto: Object, @Headers() header) {

   header['user']={id:user.sub}
    return this.taskService.create(createTaskDto, header);
  }
  
  @Version('1') 
  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  @Post("updateTaskDecision")
  updateTaskDecision(@AuthenticatedUser() user ,@Body() data:any,@Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.updateTaskDecision(data, header);
  }
  
  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  @ApiBody({
    type: TaskTypeDto,
    description: 'Assign Type to Task ',
  })
  @Post('type/task') 
  addTypeToTask(@AuthenticatedUser() user ,@Body() taskTypeDto: TaskTypeDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.addTypeToTask(taskTypeDto, header);
  }
  
  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  @Delete(':id')
  delete( @AuthenticatedUser() user ,@Param('id') id: string, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.delete(id, header);
  }
 
  @Version('1')
  @Get('')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @NoCache()
  findAllByRealm(@AuthenticatedUser() user ,@Query() neo4jQuery: PaginationParams, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findAllByRealm(neo4jQuery, header);
  }

 
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/tree')
  @NoCache()
  findAllByRealmAsTree(@AuthenticatedUser() user ,@Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findAllByRealmAsTree(header);
  }
 
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get(':id')
  @NoCache()
  findOneById(@AuthenticatedUser() user ,@Param('id') id: string, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findOneById(id, header);
  }
  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/thin/:id')
  @NoCache()
  findOneThinById(@AuthenticatedUser() user ,@Param('id') id: string, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findOneThinById(id, header);
  }

  @Version('1') 
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @ApiBody({
    type: IdentifierLabelDto,
    description: 'Workspace task tree ',
  })
  
  @Version('1')
  @Post('children/tree')
  findChildrenOfWorkSpaceAsTree(@AuthenticatedUser() user ,@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findChildrenOfWorkSpaceAsTree(idLabel, header);
  }
  
  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
   @Get('/search/allfields')
   @NoCache()
   findWithSearchString(
     @AuthenticatedUser() user ,
     @Headers() header,
     @Query() neo4jQuery: PaginationParams,
     @Query() idLabelSearchString: IdentifierLabelSearchDto
   ) {
    header['user']={id:user.sub}
     return this.taskService.findWithSearchString(header, neo4jQuery, idLabelSearchString);
   }
  
 
  @Version('1') 
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('form/type/list')
  @NoCache()
  findType(@AuthenticatedUser() user ,@Query() identifierLabelDto: IdentifierLabelDto,  @Headers() header) {

    header['user']={id:user.sub}
    return this.taskService.findTypeList(identifierLabelDto, header);
  }
  

  @Version('1') 
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('taskType/asTree')
  @NoCache()
  findTaskTypeAsTree(@AuthenticatedUser() user ,@Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findTaskTypeAsTree(header);
  }

  @Version('1') 
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('taskType/task/create')
  @NoCache()
  createTaskByTaskType(@AuthenticatedUser() user ,@Body() createNodeAndFormDto: CreateNodeAndFormDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.createTaskByTaskType(createNodeAndFormDto, header);
  }
   
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/state/List/for/user/:workSpaceId/:userId') 
  @NoCache()
  getTasksAndStatesCanBeAssignedToUser( @AuthenticatedUser() user ,@Headers() header, @Param('workSpaceId') workSpaceId?: string, @Param('userId') userId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesCanBeAssignedToUser(header, workSpaceId, userId);
  };

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/current/state/:workSpaceId/:taskId')
  @NoCache()
  getTaskCurrentState( @AuthenticatedUser() user ,@Param('workSpaceId') workSpaceId: string, @Headers() header, @Param('taskId') taskId: string) {
    header['user']={id:user.sub}
    return this.taskService.getTaskCurrentState(workSpaceId, taskId, header);
  };
  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/state/List/for/assigned/user/:workSpaceId/:userId')
  @NoCache()
  getTasksAndStatesWhichAssignedToUser(@AuthenticatedUser() user ,@Headers() header, @Param('workSpaceId') workSpaceId?: string, @Param('userId') userId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesWhichAssignedToUser(header, workSpaceId, userId);
  };
   
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/for/assigned/user/pagination/:workSpaceId')
  @NoCache()
  getTasksAndStatesWhichAssignedToUserPagination(@AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesWhichAssignedToUserPagination( header, neo4jQuery, workSpaceId);
  }


  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getTasksByRequestType/:workSpaceId/:requestTypeId')
  @NoCache()
  getTasksByRequestType( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams, @Param('workSpaceId') workSpaceId?: string,@Param('requestTypeId') requestTypeId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksByRequestType( header, neo4jQuery, workSpaceId,requestTypeId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getEffortsByTaskId/:taskId')
  @NoCache()
  getEffortsByTaskId( @AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getEffortsByTaskId(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getSparesByTaskId/:taskId')
  @NoCache()
  getSparesByTaskId( @AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getSparesByTaskId(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getMaterialRequestByTaskId/:taskId')
  @NoCache()
  getMaterialRequestByTaskId( @AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getMaterialRequestByTaskId(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getMaterialDeliveredByTaskId/:taskId')
  @NoCache()
  getMaterialDeliveredByTaskId( @AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getMaterialDeliveredByTaskId(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('/mobile/getDocumentsByTaskId/:taskId')
  @NoCache()
  getDocumentsByTaskId( @AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getDocumentsByTaskId(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/can/be/assigned/user/pagination/:workSpaceId')
  @NoCache()
  getTasksAndStatesCanBeAssignedToUserPagination( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesCanBeAssignedToUserPagination( header, neo4jQuery, workSpaceId);
  }

  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/find/task/types/related/with/workspace/:workSpaceId')
  @NoCache()
  findTaskTypesRelatedWithWorkSpace(  @AuthenticatedUser() user ,@Param('workSpaceId') workSpaceId: string, @Query() neo4jQuery: PaginationParams,@Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.findTaskTypesRelatedWithWorkSpace(workSpaceId, neo4jQuery, header);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/find/all/task/types/for/realm/level')
  @NoCache()
  findAllTaskTypes( @AuthenticatedUser() user ,@Query() neo4jQuery: PaginationParams, @Headers()  header) {
    header['user']={id:user.sub}
    return this.taskService.findAllTaskTypes(neo4jQuery, header);
  }
  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/can/be/approve/current/user/pagination/:workSpaceId')
  @NoCache()
  getTasksAndStatesCanBeApproveByCurrentUserPagination( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,
                                                                           @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}                                                                        
    return this.taskService.getTasksAndStatesCanBeApproveByCurrentUserPagination(header , neo4jQuery, workSpaceId);                                                                          
    
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('one/task/state/List/with/user/approver/date/hour/second/status/:taskId')
  @NoCache()
  async getTasksAndStateHistories( @AuthenticatedUser() user ,@Headers() header,  @Param('taskId') taskId: string) {
    header['user']={id:user.sub}
    return await this.taskService.getTasksAndStateHistories(header,taskId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('filtered/task/state/List/with/task/state/filtered/by/any/task/property/:stateStatu/:workSpaceId')
  @NoCache()
  async getAllTasksListAccordingToStateStatu( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,  @Param('stateStatu') stateStatu: string, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return await this.taskService.getAllTasksListAccordingToStateStatu(header, neo4jQuery,  stateStatu, workSpaceId);
  }
  
  
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/:stateStatu/:workSpaceId')
  @NoCache()
  async getAllContinueAndFinishedTasksListWithtLastState(@AuthenticatedUser() user ,@AuthenticatedUser() userInfo,@Headers() header, @Query() neo4jQuery: PaginationParams,  @Param('stateStatu') lastStateStatu: string, @Param('workSpaceId') workSpaceId?: string) {
   //header['user']=userInfo   //USER EKLE
   header['user']={id:user.sub}
    return await this.taskService.getAllContinueAndFinishedTasksListWithtLastState(header, neo4jQuery,  lastStateStatu, workSpaceId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/home/base/statistics')
  @NoCache()
  async getStatistics( @AuthenticatedUser() user ,@Headers() header,@Query() neo4jQuery:PaginationParams) {
    header['user']={id:user.sub}
    return await this.taskService.getStatistics(header,neo4jQuery);
  }

 
  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/can/be/assigned/user/pagination/:workSpaceId/search')
  @NoCache()
  getTasksAndStatesCanBeAssignedToUserPaginationWithSearchString(  @AuthenticatedUser() user ,@Headers() header,@Query() neo4jQuery: PaginationParams,@Param('workSpaceId') workSpaceId:string, @Query('searchString') searchString:string){
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesCanBeAssignedToUserPaginationWithSearchString(header, neo4jQuery, workSpaceId, searchString);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/for/assigned/user/pagination/:workSpaceId/search')
  @NoCache()
  getTasksAndStatesWhichAssignedToUserPaginationWithSearchString(@AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,@Query('searchString') searchString:string, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesWhichAssignedToUserPaginationWithSearchString( header, neo4jQuery,searchString, workSpaceId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/:stateStatu/:workSpaceId/search')
  @NoCache()
  async getAllContinueAndFinishedTasksListWithtLastStateWithSearchString( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,  @Param('stateStatu') lastStateStatu: string,@Query('searchString') searchString:string, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return await this.taskService.getAllContinueAndFinishedTasksListWithtLastStateWithSearchString(header, neo4jQuery, lastStateStatu, searchString, workSpaceId);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Post('filtered/task/state/List/with/task/state/statu/filtered/by/any/task/property/:stateStatu/:workSpaceId/search/by/relations')
  @ApiBody({
    type:SearchTaskDto
  })
  async getAllContinueAndFinishedTasksListWithtLastStateWithRelations( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,  @Param('stateStatu') lastStateStatu: string,@Body() relations:SearchTaskDto, @Param('workSpaceId') workSpaceId?: string) {
   
    const {searchTaskArray} = relations;
    header['user']={id:user.sub}

    return await this.taskService.getAllContinueAndFinishedTasksListWithtLastStateWithRelations(header, neo4jQuery, lastStateStatu, workSpaceId, searchTaskArray);
  }

  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('getTaskDecision/:dmnId')
  @NoCache()
  findOneDmnByDmnId(@AuthenticatedUser() user ,@Headers() header, @Param('dmnId') dmnId: string) {
    header['user']={id:user.sub}

    return this.taskService.findOneDmnByDmnId(dmnId,header);
  }


  @Version('1') 
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post("createDecisionForNeo4j")
  @ApiBody({type:Object})
  createDecisionForNeo4j(  @AuthenticatedUser() user ,@Body() data:any,@Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.createDecisionForNeo4j(data, header);
  }


  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('task/get/by/id/with/workspace/currentState/calendar/:taskId')
  @NoCache()
  async getTaskById( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams,  @Param('taskId') taskId: string) {
    header['user']={id:user.sub}
    return await this.taskService.getTaskById(header, neo4jQuery, taskId);
  }
  
  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('delete/node/from/task')
  @NoCache()
  async deleteEffortById(@AuthenticatedUser() user ,@Headers() header, @Body() deleteEffortInput: DeleteNodeFromTaskInputDto) {
    header['user']={id:user.sub}
    console.log(deleteEffortInput)
    return this.taskService.deleteNodeFromTask(deleteEffortInput.deleteNodeFromTaskInput as [DeleteNodeFromTaskInput], header);
  }


  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('/addDocumentsImages')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
   type:FileUploadDtoV2
  })
   
  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @ApiConsumes('multipart/form-data')
  async addDocumentsImages( @AuthenticatedUser() user ,@Body("body") body, @Body("document") files, @Headers() header){

    header['user']={id:user.sub};
    return this.taskService.addDocumentsImages(body,files,header);
  }
  
  // @Version('1')
  // @Roles({ roles: [SubRoles.UpdateWorkorder] })
  // @Post('/addDocumentsImages')
  // @UseInterceptors(AnyFilesInterceptor())
  // @ApiBody({
  //  type:FileUploadDto
  // })
   
  // @Version('1')
  // @Roles({ roles: [SubRoles.UpdateWorkorder] })
  // @ApiConsumes('multipart/form-data')
  // async addDocumentsImages( @AuthenticatedUser() user ,@Body("body") body,  @UploadedFiles() files: FileUploadDto, @Headers() header){

  //   header['user']={id:user.sub};
  //   return this.taskService.addDocumentsImages(body,files,header);
  // }


//   @Version('1')
//  @Roles({ roles: [SubRoles.UpdateWorkorder] })  
//  @Post('addFiles/:taskId/:taskKey')
//   @UseInterceptors(AnyFilesInterceptor())
//   @ApiBody({
//     type:FileUploadDto
//   })
   
//   @ApiConsumes('multipart/form-data')
//   addFiles( @AuthenticatedUser() user ,@Param('taskId') taskId: string,@Param('taskKey') taskKey: string, @UploadedFiles() files: FileUploadDto, @Headers() header){
//     header['user']={id:user.sub}
//     return this.taskService.addFiles(taskId,taskKey,files,header);
//   }
  








  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/for/assigned/user/pagination/:workSpaceId/priority')
  @NoCache()
  getTasksAndStatesWhichAssignedToUserPaginationWithPriority(@AuthenticatedUser() user , @Headers() header, @Query() neo4jQuery: PaginationParams, @Query('priority') priority:PriorityEnum, @Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesWhichAssignedToUserPaginationWithPriority(header, neo4jQuery, priority, workSpaceId);
  }


  @Version('1') 
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/can/be/assigned/user/pagination/:workSpaceId/priority')
  @NoCache()
  getTasksAndStatesCanBeAssignedToUserPaginationWithPriority(@AuthenticatedUser() user , @Headers() header, @Query() neo4jQuery: PaginationParams, @Param('workSpaceId') workSpaceId:string, @Query('priority') priority:PriorityEnum){
    header['user']={id:user.sub}
    return this.taskService.getTasksAndStatesCanBeAssignedToUserPaginationWithPriority(header, neo4jQuery, workSpaceId, priority);
  }


  @Version('1')
  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('workSpace/task/state/List/can/be/approve/current/user/pagination/:workSpaceId/priority')
  @NoCache()
  getTasksAndStatesCanBeApproveByCurrentUserPaginationWithPriority( @AuthenticatedUser() user ,@Headers() header, @Query() neo4jQuery: PaginationParams, @Query('priority') priority:PriorityEnum,@Param('workSpaceId') workSpaceId?: string) {
    header['user']={id:user.sub}                                                                        
    return this.taskService.getTasksAndStatesCanBeApproveByCurrentUserPaginationWithPriority(header , neo4jQuery, workSpaceId,priority);                                                                          
    
  }

  //////////////////////////////////////////////////////////////// V2 si kullanılan fonksiyonlar   ////////////////////////////////////////////////////////////////
  @ApiBody({
    type: IdentifierLabelVariableNameValueDto,
    description: 'task update V1',
  })
  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Patch()
  update(@AuthenticatedUser() user,@Body() data: IdentifierLabelVariableNameValueDto[] |any, @Headers() header) {
    header['user']={id:user.sub}
    if(Array.isArray(data)){
      return this.taskService.update(data, header);
    }
    else {
      return this.taskService.update(data['value'], header);
    }
  }
  
  
 @ApiBody({
    type: IdentifierLabelVariableNameValueDto,
    description: 'add node to task',
  }) 

  @Version('1')
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('add/node/to/task')
  addNodeToTask(@AuthenticatedUser() user ,@Body() data: IdentifierLabelVariableNameValueDto[], @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.addNodeToTask(data, header);
  }
  
 
 @Version('1')
 @Post('add/user/to/state')
 @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @NoCache()
  assignUserToTaskState(@AuthenticatedUser() user ,@Body() idLabels: IdentifierLabelDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.assignUserToTaskState(idLabels, header);
    
  };
  
  @Version('1')  
  @Roles({ roles: [SubRoles.UpdateWorkorder] })
  @Post('change/approve/state/of/task')
  @NoCache()
  updateStatu(@AuthenticatedUser() user ,@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.updateStatu(idLabel, header);
  };

 
 @Version('1')
 @Roles({ roles: [SubRoles.UpdateWorkorder] })  
 @Post('addFiles/:taskId/:taskKey')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type:FileUploadDto
  })
   
  @ApiConsumes('multipart/form-data')
  addFiles( @AuthenticatedUser() user ,@Param('taskId') taskId: string,@Param('taskKey') taskKey: string, @UploadedFiles() files: FileUploadDto, @Headers() header){
    header['user']={id:user.sub}
    return this.taskService.addFiles(taskId,taskKey,files,header);
  }
}

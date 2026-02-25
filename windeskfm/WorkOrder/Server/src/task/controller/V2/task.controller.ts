import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Headers,
  UseInterceptors,
  UploadedFiles,
  Version,
  Get,
} from '@nestjs/common';

import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { NoCache } from '@signumtte/ifmcommon';

import { AnyFilesInterceptor} from '@nestjs/platform-express';
import { IdDto, IdentifierLabelDto} from 'src/common/commonDto/identifier.label.dto';

import { FileUploadDto, FileUploadWithLinksDto } from '../../dto/create-task.dto';
import { IdentifierLabelVariableNameValueDto } from 'src/common/commonDto/identifier.label.variablename.value.dto';
import { TaskServiceV2 } from 'src/task/service/V2/task.service';
import { SubRoles } from 'src/common/const/roles.enum';
import { TaskOGMService } from 'src/task/service/V1/task.ogm.service';
import { ChangeJobInput, CreateTaskInput } from 'src/graphql/gql-types';

/**
 * Task Controller
 */
@ApiTags('taskV2')
@ApiBearerAuth('JWT-auth')
@Controller('V2/task')
export class TaskControllerV2 {
  constructor(private readonly taskService: TaskServiceV2,
     private readonly taskOgmService: TaskOGMService)
  
  {}

  @ApiBody({
    type: IdentifierLabelVariableNameValueDto,
    description: 'task update ',
  })
  
  @Version('2')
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

  @Version('2')
  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  @Post('add/node/to/task')
  addNodeToTask(@AuthenticatedUser() user ,@Body() data: IdentifierLabelVariableNameValueDto[], @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.addNodeToTask(data, header);
  }
  
 
 @Version('2')
 @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
 @Post('add/user/to/state')
  @NoCache()
  assignUserToTaskState(@AuthenticatedUser() user ,@Body() idLabels: IdentifierLabelDto, @Headers() header) {
    header['user']={id:user.sub}
    return this.taskService.assignUserToTaskState(idLabels, header);
    
  };
  
  @Version('2')  
  @Post('change/approve/state/of/task')
  @NoCache()
  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
  async updateStatu(@AuthenticatedUser() user ,@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    header['user']={id:user.sub}
    let result = await this.taskService.updateStatu(idLabel, header);
    return result;
  };

 
 @Version('2')  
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

  @Version('2')  
 @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
 @Post('addFilesWithLinks/:taskId/:taskKey')
  @ApiBody({
    type:FileUploadWithLinksDto
  })
  addFilesWithLinks( @AuthenticatedUser() user ,@Param('taskId') taskId: string,@Param('taskKey') taskKey: string, @Body() data: FileUploadWithLinksDto, @Headers() header){
    header['user']={id:user.sub}
    return this.taskService.addFilesWithLinks(taskId,taskKey,data,header);
  }


    
    @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('one/task/state/List/with/user/approver/date/hour/second/status/histories/:taskId')
    @NoCache()
    async getTasksAndStateHistories(@AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId: string) {
      header['user']={id:user.sub}
      return await this.taskOgmService.getTasksAndStateHistories(header,taskId);
    }
  



  @Roles({ roles: [SubRoles.CreateWorkorder] }) 
  @Post('create')
  async createTaskWithOGM(@AuthenticatedUser() user,@Body() data: CreateTaskInput, @Headers() header) {
     header['user']={id:user.sub}

        return await this.taskOgmService.createTaskWithOGM(data, header);

     
   }

    @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('get/localDateTime/of/string/createdAt/and/updatedAt/props/get/:label:/:dateProperty')
    @NoCache()
    async getStringToLocalDateTimeAsUTC(@AuthenticatedUser() user ,@Headers() header, @Param('label') label: string, @Param('dateProperty') dateProperty: string) {
      header['user']={id:user.sub}
      return await this.taskService.getStringToLocalDateTimeAsUTC(label,dateProperty);
    }

   @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('set/localDateTime/of/string/createdAt/and/updatedAt/props/:label:/:dateProperty')
    @NoCache()
    async setStringToLocalDateTimeAsUTC(@AuthenticatedUser() user ,@Headers() header, @Param('label') label: string, @Param('dateProperty') dateProperty: string) {
      header['user']={id:user.sub}
      return await this.taskService.setStringToLocalDateTimeAsUTC(label,dateProperty);
    }


    @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('slaReCalculate/:taskId/:newSlaId')
    @NoCache()
    async reCalculateSla(@AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId: string, @Param('newSlaId') newSlaId?: string) {
      header['user']={id:user.sub}
      if (newSlaId) {
        return await this.taskService.reCalculateSla(header, taskId, newSlaId);
      }
      return await this.taskService.reCalculateSla(header, taskId);
    }
    
    @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('finishedTaskSlaCalculation/:taskId')
    @NoCache()
    async finishedTaskSlaCalculation(@AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId: string) {
      header['user']={id:user.sub}
      return await this.taskService.finishedTaskSlaCalculation(header, taskId);
    }



   @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
   @Post('update/appointment/base/issue')
   async updateAppointmentBaseIssue(@AuthenticatedUser() user,@Body() params: ChangeJobInput, @Headers() header) {
     header['user']={id:user.sub}

        return await this.taskOgmService.updateAppointmentBaseIssue(params, header);

    }

  @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
   @Post('change/user/group/of/task')
   async changeUserGroupOfTask(@AuthenticatedUser() user,@Body() data:IdentifierLabelDto, @Headers() header) {
     header['user']={id:user.sub}
        return await this.taskOgmService.changeUserGroupOfTask(header,data)
    }


 

    @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
   @Post('assign/other/user/to/assigned/state/by/user/isnot/current/assigner')
   async assignOtherUserTaskStateOnADifferentUserByAGroupUser(@AuthenticatedUser() user,
          @Body() idLabels:IdentifierLabelDto, @Headers() header) {
     header['user']={id:user.sub}
        return await this.taskService.assignOtherUserTaskStateOnADifferentUserByAGroupUser(idLabels, header);
    } 


    @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
   @Post('send/state/to/own/user/group')
   async sendStateToGroup(@AuthenticatedUser() user,
          @Body() taskIdStateId:any, @Headers() header) {
     header['user']={id:user.sub}
        return await this.taskService.sendStateToGroup(taskIdStateId, header);
    } 

  


  @Roles({ roles: [SubRoles.ReadWorkorder] })
    @Get('check/group/list/:taskId/:stateId')
    @NoCache()
    async checkGroupList(@AuthenticatedUser() user ,@Headers() header, @Param('taskId') taskId: string, @Param('stateId') stateId?: string) {
      header['user']={id:user.sub}
      return await this.taskService.checkGroupList(header, taskId, stateId);
    }


     @Roles({ roles: [SubRoles.UpdateWorkorder] }) 
   @Post('update/cancel/task/issue')
   async cancelTask(@AuthenticatedUser() user,@Body() data:any, @Headers() header) {
     header['user']={id:user.sub}
        return await this.taskOgmService.cancelIssue(data, header);
    }
}  
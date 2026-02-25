import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, Query } from '@nestjs/common';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { CreateSiemensTaskDto } from '../dto/create.workflow.dto';
import { UpdateWorkFlowDto } from '../dto/update.workflow.dto';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { CreateStateDto } from '../dto/create.state.dto';
import { UpdateStateDto } from '../dto/updatestate.dto';
import { TaskEntegratorService } from '../services/task.entegrator.service';
import { userInfo } from 'os';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('siemens')
@ApiBearerAuth('JWT-auth')
@Controller('siemens')
export class TaskEntegratorController {
  constructor(private readonly taskEntegratorService: TaskEntegratorService) {}

   
  @ApiBody({
    type: CreateSiemensTaskDto,
    description: 'create  Service ',
  })
  @Roles({ roles: [SubRoles.CreateIssue] })
  @Post('createIssue')
  createIssueTask(@AuthenticatedUser() user, @Body() createWorkflowDto, @Headers() header) {
    header['user']={id:user.sub}
     return this.taskEntegratorService.createIssueTask(createWorkflowDto, header);
  }



   
  @ApiBody({
    type: CreateSiemensTaskDto,
    description: 'create  Service ',
  })
  @Roles({ roles: [SubRoles.CreateWorkorder] })
  @Post('createFault')
  createFaultTask(@AuthenticatedUser() user,@Body() createWorkflowDto, @Headers() header) {
    header['user']={id:user.sub}
     return this.taskEntegratorService.createFaultTask(createWorkflowDto, header);
  }
}

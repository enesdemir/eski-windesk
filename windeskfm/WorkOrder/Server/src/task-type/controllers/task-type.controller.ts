import { Controller, Get, Post, Body, Patch, Param, Delete, Headers } from '@nestjs/common';
import { TaskTypeService } from '../services/task-type.service';
import { CreateTaskTypeDto } from '../dto/create-task-type.dto';
import { UpdateTaskTypeDto } from '../dto/update-task-type.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AddDecisionModelToTaskTypeDto } from '../dto/add-decision-model-to-type';

@ApiTags('task-type')
@ApiBearerAuth('JWT-auth')
@Controller('task-type')
export class TaskTypeController {
  constructor(private readonly taskTypeService: TaskTypeService) {}

  @Post('/create')
  @NoCache()
  create(@Body() createTaskTypeDto: CreateTaskTypeDto, @Headers() headers) {
    console.log({ headers }, 'contorlller');
    return this.taskTypeService.create(createTaskTypeDto, headers);
  }

  @Get('/properties')
  @NoCache()
  getAllTaskTypeProperties(@Headers() header) {
    return this.taskTypeService.findAllTaskTypeProperties(header);
  }

  @Get('/all')
  @NoCache()
  findAll(@Headers() header) {
    return this.taskTypeService.findAll(header);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return 'this.taskTypeService.findOne(+id)';
  }
  //Moved to resolver
  /*   @Patch(':id')
  update(@Param('id') id: number, @Body() updateTaskTypeDto: UpdateTaskTypeDto, headers) {
    return this.taskTypeService.update(id, updateTaskTypeDto, headers);;
  } */

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.taskTypeService.remove(+id);
  }

  @Post('/addDecisionModelToTaskType')
  addDecisionModelToTaskType(@Body() addDecisionModelToTaskTypeDto: AddDecisionModelToTaskTypeDto, @Headers() headers) {
    return this.taskTypeService.addDecisionModelToTaskType(
      +addDecisionModelToTaskTypeDto.typeId,
      +addDecisionModelToTaskTypeDto.decisionModelId,
      headers,
    );
  }
}

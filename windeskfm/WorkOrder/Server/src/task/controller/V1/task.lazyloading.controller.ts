import { Controller, Get, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { TaskService } from '../../service/V1/task.service';
import { LazyLoadingByIdDto } from '../../dto/lazy.loading.dto';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { LazyLoadingPathIdDto } from 'src/common/dto/lazy.loading.path.id';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('task/lazyloading')
@ApiBearerAuth('JWT-auth')
@Controller('task/lazyloading')
export class TaskLazyLoadingController {
  constructor(private readonly taskService: TaskService) {}

  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Get('root')
  @NoCache()
  findLazyLoadingRoot(@Headers() header) {
    return this.taskService.findLazyLoadingRoot(header);
  }

  @Roles({ roles: [SubRoles.ReadWorkorder] })
  @Post('root/lazyLoadingById/')
  @HttpCode(200)
   
  @NoCache()
  findTaskFirstLevelNodes(@Body() lazyLoadingByIdDto: LazyLoadingByIdDto, @Headers() header) {
    return this.taskService.findTaskFirstLevelNodes(lazyLoadingByIdDto, header);
  }

  // @Post('lazyLoading/pathByKey/')
  // @HttpCode(200)
  // @ApiBody({
  //   type: LazyLoadingPathByKeyDto,
  //   description: 'create  facility structure',
  // })
  //  
  // findStructureFirstLevelNode(@Body() lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, @Headers() header) {
  //   return this.facilityStructuresService.getPathByKey(lazyLoadingPathByKeyDto, header);
  // }

  // @Post('lazyLoading/pathById/')
  // @ApiBody({
  //   type: LazyLoadingPathByIdDto,
  //   description: 'create  facility structure',
  // })
  // @HttpCode(200)
  //  
  // findPathById(@Body() lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, @Headers() header) {
  //   return this.facilityStructuresService.getPathById(lazyLoadingPathByIdDto, header);
  // }

  @Roles({ roles: [SubRoles.ReadWorkorder] }) 
  @ApiBody({
    type: LazyLoadingPathIdDto,
    description: '',
  })
  @HttpCode(200)
  @Post('/lazyloadingByPath')
  getPath(@Body() lazyLoadingPathIdDto: LazyLoadingPathIdDto, @Headers() header) {
    return this.taskService.getPath(lazyLoadingPathIdDto, header);
  }
}

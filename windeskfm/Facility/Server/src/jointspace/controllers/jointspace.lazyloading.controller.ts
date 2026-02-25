import { Controller, Get, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { JointSpaceLazyLoadingService } from '../services/jointspace.lazyloading.service';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('JointSpaces')
@ApiBearerAuth('JWT-auth')
@Controller('jointSpaces')
export class JointSpaceLazyLoadingController {
  constructor(private readonly jointSpaceLazyLoadingService: JointSpaceLazyLoadingService) {}

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('')
  @NoCache()
  findRoot(@Headers() header) {
    return this.jointSpaceLazyLoadingService.findRoot(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoadingByKey/')
   
  findStructureFirstLevelNodes(@Body() lazyLoadingByKeyDto: LazyLoadingByKeyDto, @Headers() header) {
    return this.jointSpaceLazyLoadingService.findChildrensByKey(lazyLoadingByKeyDto, header);
  }
 
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathByKey/')
  @ApiBody({
    type: LazyLoadingPathByKeyDto,
    description: 'create  facility structure',
  })
   
  findStructureFirstLevelNode(@Body() lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, @Headers() header) {
    return this.jointSpaceLazyLoadingService.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathDto,
    description: 'create  facility structure',
  })
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/path')
  getPath(@Body() lazyLoadingPathDto: LazyLoadingPathDto, @Headers() header) {
    return this.jointSpaceLazyLoadingService.getPath(lazyLoadingPathDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathById/')
  @ApiBody({
    type: LazyLoadingPathByIdDto,
    description: 'create  facility structure',
  })
  @HttpCode(200)
   
  findPathById(@Body() lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, @Headers() header) {
    return this.jointSpaceLazyLoadingService.getPathById(lazyLoadingPathByIdDto, header);
  }
}

import { Controller, Get, Post, Body, Param, Headers } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { SystemLazyLoadingService } from '../services/system.lazyloading.service';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('systemsLazyLoading')
@ApiBearerAuth('JWT-auth')
@Controller('systemsLazyLoading')
export class StructureLazyLoadingController {
  constructor(private readonly systemService: SystemLazyLoadingService) {}

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('')
   
  @NoCache()
  findRoot(@Headers() header) {
    return this.systemService.findRoot(header);
  }
 
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('lazyLoading/:key/:leafType')
   
  @NoCache()
  findStructureFirstLevelNodes(@Param('key') key: string, @Param('leafType') leafType: string, @Headers() header) {
    return this.systemService.findChildrensByKey(key, leafType, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('lazyLoading/pathByKey/')
  @ApiBody({
    type: LazyLoadingPathByKeyDto,
    description: 'create  facility structure',
  })
   
  findStructureFirstLevelNode(@Body() lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, @Headers() header) {
    return this.systemService.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathDto,
    description: 'create  facility structure',
  })

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('lazyLoading/path')
  getPath(@Body() lazyLoadingPathDto: LazyLoadingPathDto, @Headers() header) {
    return this.systemService.getPath(lazyLoadingPathDto, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('lazyLoading/filter/:key/:leafType/:filterKey')
   
  @NoCache()
  findChildrensByKeyAndFilterIt(
    @Param('key') key: string,
    @Param('leafType') leafType: string,
    @Headers() header,
    @Param('filterKey') filterKey: string,
  ) {
    return this.systemService.findChildrensByKeyAndFilterIt(key, leafType, header, filterKey);
  }
}

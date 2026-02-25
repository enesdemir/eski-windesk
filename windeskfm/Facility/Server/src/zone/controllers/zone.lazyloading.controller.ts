import { Controller, Get, Post, Body, Headers } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { ZoneLazyLoadingService } from '../services/zone.lazyloading.service';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('Zones')
@ApiBearerAuth('JWT-auth')
@Controller('zones')
export class ZoneLazyLoadingController {
  constructor(private readonly zoneLazyLoadingService: ZoneLazyLoadingService) {}

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('')
   
  @NoCache()
  findRoot(@Headers() header) {
    return this.zoneLazyLoadingService.findRoot(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoadingByKey/')
   
  findStructureFirstLevelNodes(@Body() lazyLoadingByKeyDto: LazyLoadingByKeyDto, @Headers() header) {
    return this.zoneLazyLoadingService.findChildrensByKey(lazyLoadingByKeyDto, header);
  }
  
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathByKey/')
  @ApiBody({
    type: LazyLoadingPathByKeyDto,
    description: 'create  facility structure',
  })
   
  findStructureFirstLevelNode(@Body() lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, @Headers() header) {
    return this.zoneLazyLoadingService.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathDto,
    description: 'create  facility structure',
  })
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/path')
  getPath(@Body() lazyLoadingPathDto: LazyLoadingPathDto, @Headers() header) {
    return this.zoneLazyLoadingService.getPath(lazyLoadingPathDto, header);
  }
}

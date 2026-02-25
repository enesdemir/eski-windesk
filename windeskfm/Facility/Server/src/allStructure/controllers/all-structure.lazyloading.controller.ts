import { Controller, Get, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';

import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';

import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { AllStructureLazyLoadingService } from '../services/all-structure.lazyloading.service';
import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';
import { SubRoles } from 'src/common/const/roles.enum';



@ApiTags('all-structures')
@ApiBearerAuth('JWT-auth')
@Controller('all-structures')
export class AllStructureLazyLoadingController {
  constructor(private readonly facilityStructuresService: AllStructureLazyLoadingService) {}

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('')
  @NoCache()
  findRoot(@Headers() header) {
    console.log('here');
    return this.facilityStructuresService.findRoot(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoadingByKey/')
  @HttpCode(200)
   
  @NoCache()
  findStructureFirstLevelNodes(@Body() lazyLoadingByKeyDto: LazyLoadingByKeyDto, @Headers() header) {
    return this.facilityStructuresService.findChildrensByKey(lazyLoadingByKeyDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathByKey/')
  @HttpCode(200)
  @ApiBody({
    type: LazyLoadingPathByKeyDto,
    description: 'create  facility structure',
  })
   
 
  findStructureFirstLevelNode(@Body() lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, @Headers() header) {
    return this.facilityStructuresService.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathById/')
  @ApiBody({
    type: LazyLoadingPathByIdDto,
    description: 'create  facility structure',
  })
  @HttpCode(200)
   

  findPathById(@Body() lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, @Headers() header) {
    return this.facilityStructuresService.getPathById(lazyLoadingPathByIdDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/pathWithJointSpacesById/')
  @ApiBody({
    type: LazyLoadingPathByIdDto,
    description: 'create  facility structure',
  })
  @HttpCode(200)
   
  getPathWithJointSpacesById(@Body() lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, @Headers() header) {
    return this.facilityStructuresService.getPathWithJointSpacesById(lazyLoadingPathByIdDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathDto,
    description: 'create  facility structure',
  })
  @HttpCode(200)
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('lazyLoading/path')
  getPath(@Body() lazyLoadingPathDto: LazyLoadingPathDto, @Headers() header) {
    return this.facilityStructuresService.getPath(lazyLoadingPathDto, header);
  }
}

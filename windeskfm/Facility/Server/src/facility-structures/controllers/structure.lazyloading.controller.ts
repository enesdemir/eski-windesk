import { Controller, Get, Post, Body, Headers, HttpCode, Req, Param } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { StructureLazyLoadingService } from '../services/structure.lazyloading.service';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';

import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { LazyLoadingByKeyDto } from '../dto/lazy.loading.dto';
import { MetricService } from 'src/metrics/metric.service';
import { SubRoles } from 'src/common/const/roles.enum';


@ApiTags('structures')
@ApiBearerAuth('JWT-auth')
@Controller('structures')
export class StructureLazyLoadingController {
  constructor(private readonly facilityStructuresService: StructureLazyLoadingService,private readonly metricService:MetricService) {}

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('')
   
  @NoCache()
  findRoot(@Req() req,@Headers() header) {
    this.metricService.recordRequest(req.originalUrl);
    return this.facilityStructuresService.findRoot(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('tree')
  @NoCache()
  async getTree(@Headers() header) {
    return await this.facilityStructuresService.getTree(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('tree/parents/:id')
  @NoCache()
  async getAllParentsOfAnyGivenStructureId(@Param('id') id: string) {
    return await this.facilityStructuresService.getAllParentsOfAnyGivenStructureId(Number(id));
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('tree/revalidate-cache')
  @HttpCode(200)
  @NoCache()
  async revalidateTreeCache(@Headers() header) {
    return await this.facilityStructuresService.clearTreeCache(header);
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

import { Controller, Get, Post, Body, Headers, HttpCode } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { ListStructureService } from '../services/list.structure.service';
import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';


@ApiTags('structure/lazyloading')
@ApiBearerAuth('JWT-auth')
@Controller('structure/lazyloading')
export class ListStructureLazyLoadingController {
  constructor(private readonly structureService: ListStructureService) {}

  @Post('/lazyLoading/root/byIdAndLabels')
   
  @ApiBody({
    type: IdentifierLabelDto,
    description: '',
  })
  @NoCache()
  findLazyLoadingRoot(@Body() idsLabels: IdentifierLabelDto[], @Headers() header) {
    return this.structureService.findLazyLoadingRoot(idsLabels, header);
  }

  @Post('/lazyLoadingById')
  @HttpCode(200)
   
  @NoCache()
  findStructureFirstLevelNodes(@Body() lazyLoadingByIdDto: LazyLoadingByIdDto, @Headers() header) {
    return this.structureService.findStructureFirstLevelNodes(lazyLoadingByIdDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathByIdAndLabelDto,
    description: '',
  })
  @HttpCode(200)
  @Post('/lazyloadingByPath')
  getPath(@Body() lazyLoadingPathIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, @Headers() header) {
    return this.structureService.getPath(lazyLoadingPathIdAndLabelDto, header);
  }
  @HttpCode(200)
  @Post('/filter/lazyloadingByPath')
  getPathFilterByIds(@Body() lazyLoadingPathIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, @Headers() header) {
    return this.structureService.getPathFilterByIds(lazyLoadingPathIdAndLabelDto, header);
  }
}

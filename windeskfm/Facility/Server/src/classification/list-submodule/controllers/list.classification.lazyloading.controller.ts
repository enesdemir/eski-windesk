import { Controller, Get, Post, Body, Headers, HttpCode, Param } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { ListClassificationService } from '../services/list.classification.service';


@ApiTags('list-classification-lazyloading')
@ApiBearerAuth('JWT-auth')
@Controller('list-classification-lazyloading')
export class ListClassificationLazyController {
  constructor(private readonly classificationService: ListClassificationService) {}
  
  
  @Get('/:label')
   
  @NoCache()
  findRootByRealm(@Param('label') label : string, @Headers() header) {
    return this.classificationService.findRootByRealm(label, header);
  }

  @Post('/lazyLoading/root/byIdAndLabels')
   
  @ApiBody({
    type: IdentifierLabelDto,
    description: '',
  })
  @NoCache()
  findLazyLoadingRoot(@Body() idsLabels: IdentifierLabelDto[], @Headers() header) {
    return this.classificationService.findLazyLoadingRoot(idsLabels, header);
  }

  @Post('/lazyLoadingById')
  @HttpCode(200)
   
  @NoCache()
  findStructureFirstLevelNodes(@Body() lazyLoadingByIdDto: LazyLoadingByIdDto, @Headers() header) {
    return this.classificationService.findClassificationFirstLevelNodes(lazyLoadingByIdDto, header);
  }

   
  @ApiBody({
    type: LazyLoadingPathByIdAndLabelDto,
    description: '',
  })
  @HttpCode(200)
  @Post('/lazyloadingByPath')
  getPath(@Body() lazyLoadingPathIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, @Headers() header) {
    return this.classificationService.getPath(lazyLoadingPathIdAndLabelDto, header);
  }
  @HttpCode(200)
  @Post('/filter/lazyloadingByPath')
  getPathFilterByIds(@Body() lazyLoadingPathIdAndLabelDto: LazyLoadingPathByIdAndLabelDto, @Headers() header) {
    return this.classificationService.getPathFilterByIds(lazyLoadingPathIdAndLabelDto, header);
  }
}

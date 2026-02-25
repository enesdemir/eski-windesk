import { Controller, Get, Post, Body, Headers, HttpCode, Query } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { ListStructureService } from '../services/list.structure.service';
import { LazyLoadingByIdDto } from '../dto/lazy.loading.id.dto';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByIdAndLabelDto } from '../dto/lazy.loading.path.id.label.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';


@ApiTags('list-structure')
@ApiBearerAuth('JWT-auth')
@Controller('list-structure')
export class ListStructureController {
  constructor(private readonly structureService: ListStructureService) {}

  @Get('')
   
  @NoCache()
  findStructuresOneLevel(@Query()labelDto:LabelDto, @Headers() header) {
    return this.structureService.findStructuresOneLevel(labelDto, header);
  }
}

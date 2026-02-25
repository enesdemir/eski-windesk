import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
  Header,
} from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';

import { ListComponentService } from '../services/list.component.service';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { SearchParamsFiltersPagination } from '../dto/search.params.filters.pagination.dto';

@ApiTags('list-component')
@ApiBearerAuth('JWT-auth')
@Controller('list-component')
export class ListComponentController {
  constructor(private readonly listComponentService: ListComponentService) {}
  
  @Post('/searchByColumn')
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Body() searchParamsFiltersPagination: SearchParamsFiltersPagination
  ) {
    
    const { searchColumn, searchType, searchString, filterColumn, filterColumnIds, paginationParams } = searchParamsFiltersPagination;

    return this.listComponentService.findWithSearchStringByColumn(
      header,
      paginationParams,
      searchColumn,
      searchString,
      searchType,
      filterColumn,
      filterColumnIds
    );
  }
}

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


import { SearchParamsFiltersPagination } from '../dto/search.params.filters.pagination.dto';
import { ListSpareService } from '../services/list.spare.service';

@ApiTags('list-spare')
@ApiBearerAuth('JWT-auth')
@Controller('list-spare')
export class ListSpareController {
  constructor(private readonly listSpareService: ListSpareService) {}
  
  @Post('/searchByColumn')
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Body() searchParamsFiltersPagination: SearchParamsFiltersPagination
  ) {
    
    const { searchColumn, searchType, searchString, filterColumn, filterColumnIds, paginationParams } = searchParamsFiltersPagination;

    return this.listSpareService.findWithSearchStringByColumn(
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

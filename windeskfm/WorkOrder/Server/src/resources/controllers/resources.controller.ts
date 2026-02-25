import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, Query } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { ResourcesService } from '../services/resources.service';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { CreateAssetResourcesArray, GetAssetResourcesDto } from '../dto/create.asset.resources.dto';
import { CreateStructureResourcesArray, GetStructureResourcesDto } from '../dto/create.structure.resources.dto';
import { DeleteAssetResourcesDto } from '../dto/delete.asset.resources.dto';
import { DeleteStructureResourcesDto } from '../dto/delete.structure.resources.dto';
import { SearchAssetResourcesDto, SearchStructureResourcesDto } from '../dto/search.asset.resources.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('resources')
@ApiBearerAuth('JWT-auth')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

   
  @ApiBody({
    type: CreateAssetResourcesArray,
    description: 'create  type resource ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/asset')
  createAssetResource(@Body() createTypeResourcesArray: CreateAssetResourcesArray, @Headers() header) {
    return this.resourcesService.createAssetResource(createTypeResourcesArray, header);
  }

   
  @ApiBody({
    type: GetAssetResourcesDto,
    description: 'get  type resources ',
  })
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/getAsset')
  getAssetResource(
    @Body() getTypeResourcesDto: GetAssetResourcesDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.resourcesService.getAssetResource(getTypeResourcesDto, neo4jQuery, header);
  }

   
  @ApiBody({
    type: CreateStructureResourcesArray,
    description: 'create  structure resource ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/structure')
  createStructureResource(@Body() createStructureResourcesArray: CreateStructureResourcesArray, @Headers() header) {
    return this.resourcesService.createStructureResource(createStructureResourcesArray, header);
  }

   
  @ApiBody({
    type: GetStructureResourcesDto,
    description: 'get  structure resources ',
  })
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/getStructure')
  getStructureResource(
    @Body() getStructureResourcesDto: GetStructureResourcesDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.resourcesService.getStructureResource(getStructureResourcesDto, neo4jQuery, header);
  }

   
  @ApiBody({
    type: GetStructureResourcesDto,
    description: 'get  structure resources ',
  })
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/getParentResourceStructure')
  getParentResourceStructure(
    @Body() getStructureResourcesDto: GetStructureResourcesDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.resourcesService.getParentResourceStructure(getStructureResourcesDto, neo4jQuery, header);
  }

   
  @ApiBody({
    type: GetAssetResourcesDto,
    description: 'get parent  asset resources ',
  })
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/getParentResourceAsset')
  getParentResourceAsset(
    @Body() getAssetResourcesDto: GetAssetResourcesDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.resourcesService.getParentResourceAsset(getAssetResourcesDto, neo4jQuery, header);
  }

   
  @ApiBody({
    type: DeleteAssetResourcesDto,
    description: 'delete asset resource ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/deleteAssetResource')
  deleteAssetResource(@Body() deleteAssetResourcesDto: DeleteAssetResourcesDto, @Headers() header) {
    return this.resourcesService.deleteAssetResource(deleteAssetResourcesDto, header)
  }

   
  @ApiBody({
    type: DeleteAssetResourcesDto,
    description: 'delete asset resource ',
  })
  @Roles({ roles: [SubRoles.UpdateWorkspace] })
  @Post('/deleteStructureResource')
  deleteStructureResource(
    @Body() deleteStructureResourcesDto: DeleteStructureResourcesDto,
    @Headers() header,
  ) {
    return this.resourcesService.deleteStructureResource(deleteStructureResourcesDto, header);
  }

  //  
  // @ApiBody({
  //   type: DeleteStructureResourcesDto,
  //   description: 'delete structure resource ',
  // })
  // @Post('/deleteStructureResource')
  // deleteStructureResource(@Body() deleteStructureResourcesDto: DeleteStructureResourcesDto, @Headers() header) {
  //   return this.resourcesService.deleteStructureResource(deleteStructureResourcesDto, header);
  // }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/searchAssetResource')
  @ApiBody({
    type: SearchAssetResourcesDto,
    description: 'search asset resource ',
  })
   
  findAssetWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Body() searchDto:SearchAssetResourcesDto
  ) {
    return this.resourcesService.findAssetWithSearchString(header,searchDto, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/searchAssetByColumn')
  //@Unprotected()
   
  @NoCache()
  findAssetWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Body() searchDto:SearchAssetResourcesDto
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.resourcesService.findAssetWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchDto
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/searchStructureResource')
  @ApiBody({
    type: SearchStructureResourcesDto,
    description: 'search asset resource ',
  })
   
  findStructureWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Body() searchDto:SearchStructureResourcesDto
  ) {
    return this.resourcesService.findStructureWithSearchString(header,searchDto, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Post('/searchStructureByColumn')

   
  @NoCache()
  findStructureWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Body() searchDto:SearchStructureResourcesDto
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.resourcesService.findStructureWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchDto
    );
  }

 

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.resourcesService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.resourcesService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnOrderSearchedString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.resourcesService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/search/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.resourcesService.findWithSearchStringTotalCount(header, searchString);
  }
  @Roles({ roles: [SubRoles.ReadWorkspace] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.resourcesService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }
}

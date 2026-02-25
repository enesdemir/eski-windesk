import { Controller, Get, Post, Body, Param, Delete, Headers, Query } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { SystemComponentRelationDto } from '../dto/component.relation.dto';
import { SystemComponentService } from '../services/component.relation.service';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { SearchParams } from 'src/component/dto/pagination.query';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('System-Components')
@ApiBearerAuth('JWT-auth')
@Controller('systemComponents')
export class SystemComponentRelationController {
  constructor(private readonly systemComponentService: SystemComponentService) {}

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/totalCount/:system_id')
  //@Unprotected()
   
  @NoCache()
  findOneTotalCount(@Param('system_id') system_id: string, @Headers() header) {
    const { language, realm } = header;
    return this.systemComponentService.findOneTotalCount(system_id, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/byKey/totalCount/:system_key')
  //@Unprotected()
   
  @NoCache()
  findOneTotalCountByKey(@Param('system_key') system_key: string, @Headers() header) {
    const { language, realm } = header;
    return this.systemComponentService.findOneTotalCountByKey(system_key, realm, language);
  }

  ////////////////////////////////////////
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchString(
    @Param('system_id') system_id: string,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    const { realm, language } = header;
    return this.systemComponentService.findWithSearchString(system_id, realm, language, neo4jQuery, searchString);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Param('system_id') system_id: string,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
    const { realm, language } = header;
    return this.systemComponentService.findWithSearchStringByColumn(
      system_id,
      realm,
      language,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search/order/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Param('system_id') system_id: string,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    const { realm, language } = header;
    return this.systemComponentService.findWithSearchStringOrderSearchedString(
      system_id,
      realm,
      language,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn/order/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnOrderSearchedString(
    @Param('system_id') system_id: string,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
  ) {
    const { realm, language } = header;
    const { searchColumn, searchType, searchString } = searchParams;

    return this.systemComponentService.findWithSearchStringByColumnOrderSearchedString(
      system_id,
      realm,
      language,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search/totalCount/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(
    @Param('system_id') system_id: string,
    @Headers() header,
    @Query('searchString') searchString: string,
  ) {
    const { realm, language } = header;
    return this.systemComponentService.findWithSearchStringTotalCount(system_id, realm, language, searchString);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn/totalCount/:system_id')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(
    @Param('system_id') system_id: string,
    @Headers() header,
    @Query() searchParams: SearchParams,
  ) {
    const { realm, language } = header;
    const { searchColumn, searchType, searchString } = searchParams;
    return this.systemComponentService.findWithSearchStringByColumnTotalCount(
      system_id,
      realm,
      language,
      searchColumn,
      searchString,
      searchType,
    );
  }

  ////////////////////////////////////////

   
  @ApiBody({
    type: SystemComponentRelationDto,
    description: 'create  System/Components relations ',
  })
  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post()
  create(@Body() systemComponentRelationDto: SystemComponentRelationDto, @Headers() header) {
    return this.systemComponentService.create(systemComponentRelationDto, header);
  }
  
  @Roles({ roles: [SubRoles.DeleteAssetDefinitions] })
  @Delete(':parent_key')
   
  remove(@Param('parent_key') parent_key: string, @Body() children_keys: string[], @Headers() header) {
    return this.systemComponentService.delete(parent_key, children_keys, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('components/list/:key')
  @NoCache()
  async findComponentsAndTypesIncludedBySystem(
    @Param('key') key: string,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
  ) {
    return await this.systemComponentService.findComponentsAndTypesIncludedBySystem(key, header, neo4jQuery);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  Header,
  Query,
  UploadedFile,
  UseInterceptors,
  Res,
  UploadedFiles,
} from '@nestjs/common';
import { Roles,AuthenticatedUser } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import { TypesService } from '../services/types.service';
import { CreateTypesDto, TypeGetDto, TypeSuperSet, TypeSuperSetEnum } from '../dto/create.types.dto';
import { UpdateTypesDto } from '../dto/update.tpes.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { SearchParams } from 'src/component/dto/pagination.query';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchByIdDto } from '../dto/searchById.types.dto';
import { VirtualNodeDto } from '../dto/virtual.node.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('types')
@ApiBearerAuth('JWT-auth')
@Controller('types')
export class TypesController {
  constructor(private readonly typeService: TypesService) {}

  // mobil
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/getMobileAllTypesWithMeasurementUnitAndAmount')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  getMobileAllTypesWithMeasurementUnitAndAmount(
    @Headers() header,
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Query() neo4jQuery: PaginationParams,
    @AuthenticatedUser() user 
  ) {
    header['user']={id:user?.sub}; 
    return this.typeService.getMobileAllTypesWithMeasurementUnitAndAmount(superSet, header, neo4jQuery);
  }

   
  @ApiBody({
    type: CreateTypesDto,
    description: 'create  Types ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateAssetDefinitions] }) 
  @Post()
  async create(@Body() createTypesDto: any, @Headers() header, @UploadedFiles() files: Array<Express.Multer.File>) {
    if (createTypesDto['parent'] == undefined) {
      const pr = await isValidObject<CreateTypesDto>(createTypesDto, CreateTypesDto);
      return this.typeService.create(pr, header);
    }
    const pr = await isValidFormData<CreateTypesDto>(createTypesDto, 'parent', CreateTypesDto);
    return this.typeService.create(pr, header, files);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('totalCount')
  //@Unprotected()
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
   
  @NoCache()
  findOneTotalCount(@Query('superSet') superSet = TypeSuperSetEnum.ALL, @Headers() header,@AuthenticatedUser() user ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findNodesTotalCount(superSet, header);
  }
   
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchString(
    @Headers() header,
    // @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Query('superSet') superSet: TypeSuperSetEnum,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @AuthenticatedUser() user 
  ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findWithSearchString(superSet, header, neo4jQuery, searchString);
  }

  // image çalışıyor
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/searchLimitedById')
  @ApiBody({
    type: SearchByIdDto,
    description: 'search  Types ',
  })
   
  findWithLimitedIdSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Body() searchIdArray: SearchByIdDto,
  ) {
    return this.typeService.findWithLimitedIdSearchString(header, searchIdArray, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @AuthenticatedUser() user 
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    header['user']={id:user?.sub}; 
    return this.typeService.findWithSearchStringByColumn(
      superSet,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/searchLimitedByIdByColumn')
  @ApiBody({
    type: SearchByIdDto,
    description: 'search  Types ',
  })
   
  @NoCache()
  findWithSearchStringByColumnLimitedById(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Body() searchIdArray: SearchByIdDto,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.typeService.findWithSearchStringByColumnLimitedById(
      searchIdArray,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search/order')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
    @AuthenticatedUser() user 
  ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findWithSearchStringWithSearchedStringTotalCount(
      superSet,
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn/order')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnOrderSearchedString(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @AuthenticatedUser() user 
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
    header['user']={id:user?.sub}; 
    return this.typeService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      superSet,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/search/totalCount')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Headers() header,
    @Query('searchString') searchString: string,
    @AuthenticatedUser() user 
  ) {
    header['user']={id:user?.sub};  
    return this.typeService.findWithSearchStringTotalCount(superSet, header, searchString);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/searchByColumn/totalCount')
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Headers() header,
    @Query() searchParams: SearchParams,
    @AuthenticatedUser() user 
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
    header['user']={id:user?.sub}; 
    return this.typeService.findWithSearchStringByColumnTotalCount(
      superSet,
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('')
  //@Unprotected()
  @ApiQuery({ name: 'superSet', type: TypeSuperSet })
   
  @NoCache()
  findNodesByRealm(
    @Query('superSet') superSet = TypeSuperSetEnum.ALL,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
    @AuthenticatedUser() user 
  ) {

    header['user']={id:user?.sub};  
    return this.typeService.findNodesByRealm(superSet, header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/findAllComponentsByTypeId/:typeId')
  //@Unprotected()
   
  @NoCache()
  findAllComponentByTypeId(@Headers() header, @Param('typeId') typeId: string, @AuthenticatedUser() user ) {
    header['user']={id:user?.sub};
    return this.typeService.findAllComponentByTypeId(header, typeId);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/getExternalNodeById/:typeId')
  //@Unprotected()
   
  @NoCache()
  getExternalNodeById(@Headers() header, @Param('typeId') typeId: string,@AuthenticatedUser() user ) {
    header['user']={id:user?.sub};  
    return this.typeService.getExternalNodeById(typeId, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] }) 
  @Patch(':id')
  @NoCache()
  @UseInterceptors(AnyFilesInterceptor())
   
  async update(
    @Param('id') id: string,
    @Body() updateAssetDto: any,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (updateAssetDto['parent'] == undefined) {
      const pr = await isValidObject<UpdateTypesDto>(updateAssetDto, UpdateTypesDto);
      return this.typeService.update(id, pr, header);
    }
    const pr = await isValidFormData<UpdateTypesDto>(updateAssetDto, 'parent', UpdateTypesDto);
    return this.typeService.update(id, pr, header, files);
  }

  @Roles({ roles: [SubRoles.DeleteAssetDefinitions] }) 
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header) {
    return this.typeService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('/identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header,@AuthenticatedUser() user ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findOneNodeById(id, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header,@AuthenticatedUser() user ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findOneNode(key, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post('importWithExcel')
   
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single excel file',
  })
  @ApiConsumes('multipart/form-data')
  addTypeWithCobie(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.typeService.addTypeWithCobie(file, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/excel/getTypes')
   
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="types.xlsx"')
  getTypesExcel(@Res() res, @Body() body: ExportExcelDtoForType, @Headers() header: UserInformationInterface) {
    return this.typeService.getTypesExcel(res, body, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/findAll/type')
   
  @NoCache()
  findAllTypes(@Headers() header: MainHeaderInterface,@AuthenticatedUser() user ) {
    header['user']={id:user?.sub}; 
    return this.typeService.findAllTypes(header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/multipleGet')
   
  @ApiBody({
    type: TypeGetDto,
    description: 'Get multiple type',
  })
  multipleGet(@Body() data: TypeGetDto, @Headers() header) {
    return this.typeService.multipleGet(data, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/getVirtualNodeForWintegration')
   
  @ApiBody({
    type: VirtualNodeDto,
    description: 'Get virtual node for wintegration',
  })
  getVirtualNodeForWintegration(@Body() data: VirtualNodeDto, @Headers() header) {
    return this.typeService.getVirtualNodeForWintegration(data, header);
  }



  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })  
  @ApiBody({
    type: CreateTypesDto,
    description: 'create Types ',
  })
  @Post("/typeExample")
  async typeExample(@Body() createTypesDto: any, @Headers() header) {
   
    return this.typeService.typeExample(createTypesDto, header);
  }
}

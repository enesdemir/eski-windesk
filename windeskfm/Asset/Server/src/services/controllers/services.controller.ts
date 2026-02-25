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
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import { ServicesService } from '../services/services.service';
import { CreateServiceDto, TypeGetDto } from '../dto/create.services.dto';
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
import { UpdateServiceDto } from '../dto/update.services.dto';

@ApiTags('services')
@ApiBearerAuth('JWT-auth')
@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

   
  @ApiBody({
    type: CreateServiceDto,
    description: 'create  Service ',
  })
  @Post()
  @UseInterceptors(AnyFilesInterceptor())
  async create(@Body() createTypesDto: any, @Headers() header, @UploadedFiles() files: Array<Express.Multer.File>) {
    if (createTypesDto['parent'] == undefined) {
      const pr = await isValidObject<CreateServiceDto>(createTypesDto, CreateServiceDto);
      return this.servicesService.create(pr, header);
    }
    const pr = await isValidFormData<CreateServiceDto>(createTypesDto, 'parent', CreateServiceDto);
    return this.servicesService.create(pr, header, files);
  }

  @Get('')
  //@Unprotected()
   
  @NoCache()
  findNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.servicesService.findNodesByRealm(header, neo4jQuery);
  }

  @Get('totalCount')
  //@Unprotected()
   
  @NoCache()
  findOneTotalCount(@Headers() header) {
    return this.servicesService.findNodesTotalCount(header);
  }

  @Get('/search')
  //@Unprotected()
   
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.servicesService.findWithSearchString(header, neo4jQuery, searchString);
  }

  @Get('/searchByColumn')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.servicesService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Get('/search/order')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.servicesService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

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

    return this.servicesService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  @Get('/search/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.servicesService.findWithSearchStringTotalCount(header, searchString);
  }

  @Get('/searchByColumn/totalCount')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.servicesService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Get('/getExternalNodeById/:typeId')
  //@Unprotected()
   
  @NoCache()
  getExternalNodeById(@Headers() header, @Param('typeId') typeId: string) {
    return this.servicesService.getExternalNodeById(typeId, header);
  }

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
      const pr = await isValidObject<UpdateServiceDto>(updateAssetDto, UpdateServiceDto);
      return this.servicesService.update(id, pr, header);
    }
    const pr = await isValidFormData<UpdateServiceDto>(updateAssetDto, 'parent', UpdateServiceDto);
    return this.servicesService.update(id, pr, header, files);
  }

  @Delete(':id')
   
  remove(@Param('id') id: string, @Headers() header) {
    return this.servicesService.remove(id, header);
  }

   
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.servicesService.findOneNode(key, header);
  }

   
  @Get('/identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.servicesService.findOneNodeById(id, header);
  }

  @Post('/multipleGet')
   
  @ApiBody({
    type: TypeGetDto,
    description: 'Get multiple type',
  })
  multipleGet(@Body() data: TypeGetDto, @Headers() header) {
    return this.servicesService.multipleGet(data, header);
  }
}

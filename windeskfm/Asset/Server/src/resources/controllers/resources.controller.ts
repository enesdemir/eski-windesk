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
import { ResourceUpdateDto, UpdateResourceDto } from '../dto/update.resource.dto';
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
import { ResourcesService } from '../services/resources.service';
import {
  CreateResourceDto,
  CreateResourceDtoArray,
  CreateResourceDtoV2,
  ResourceDeleteDto,
  ResourceGetDto,
} from '../dto/create.resource.dto';
import { IdentifierAmountDto } from 'src/common/commonDto/identifier.amount.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('resources')
@ApiBearerAuth('JWT-auth')
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourceService: ResourcesService) {}

  @ApiBody({
    type: CreateResourceDto,
    description: 'create  Types ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateResource] })
  @Post()
  async create(@Body() createResourceDto: any, @Headers() header, @UploadedFiles() files: Array<Express.Multer.File>) {
    if (createResourceDto['parent'] == undefined) {
      const pr = await isValidObject<CreateResourceDto>(createResourceDto, CreateResourceDto);
      return this.resourceService.create(pr, header);
    }
    const pr = await isValidFormData<CreateResourceDto>(createResourceDto, 'parent', CreateResourceDto);
    return this.resourceService.create(pr, header, files);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/getByCode')
  @NoCache()
  getResourceByKey(@Query('key') key: string, @Headers() header) {
    return this.resourceService.getResourceByKey(key, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('')
  //@Unprotected()
  @NoCache()
  findNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.resourceService.findNodesByRealm(header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('totalCount')
  //@Unprotected()
  @NoCache()
  findOneTotalCount(@Headers() header) {
    return this.resourceService.findNodesTotalCount(header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/search')
  //@Unprotected()
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.resourceService.findWithSearchString(header, neo4jQuery, searchString);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/searchByColumn')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.resourceService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/search/order')
  //@Unprotected()
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.resourceService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadResource] })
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

    return this.resourceService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/search/totalCount')
  //@Unprotected()
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.resourceService.findWithSearchStringTotalCount(header, searchString);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.resourceService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }
  @Roles({ roles: [SubRoles.UpdateResource] })
  @Patch(':id')
  @NoCache()
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @Param('id') id: string,
    @Body() updateResourceDto: any,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (updateResourceDto['parent'] == undefined) {
      const pr = await isValidObject<UpdateResourceDto>(updateResourceDto, UpdateResourceDto);
      return this.resourceService.update(id, pr, header);
    }
    const pr = await isValidFormData<UpdateResourceDto>(updateResourceDto, 'parent', UpdateResourceDto);
    return this.resourceService.update(id, pr, header, files);
  }
  @Roles({ roles: [SubRoles.DeleteResource] })
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header) {
    return this.resourceService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.resourceService.findOneNode(key, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.resourceService.findOneNodeById(id, header);
  }

  @Roles({ roles: [SubRoles.CreateResource] })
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
  addResourcesWithCobie(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.resourceService.addResourcesWithCobie(file, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Post('/excel/getResources')
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="resources.xlsx"')
  getResourcesExcel(@Res() res, @Body() body: ExportExcelDtoForType, @Headers() header: UserInformationInterface) {
    return this.resourceService.getResourcesExcel(res, body, header);
  }
  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('/findAll/resources')
  @NoCache()
  findAllResources(@Headers() header: MainHeaderInterface) {
    return this.resourceService.findAllResources(header);
  }

  @Roles({ roles: [SubRoles.CreateResource] })
  @Post('/multipleCreator')
  @ApiBody({
    type: CreateResourceDtoArray,
    description: 'create  multiple resources',
  })
  async multipleCreator(@Body() dtoArray: CreateResourceDtoArray, @Headers() header) {
    return this.resourceService.multipleCreator(dtoArray.items, header);
  }

  @Roles({ roles: [SubRoles.DeleteResource] })
  @Post('/multipleDelete/byId')
  @ApiBody({
    type: ResourceDeleteDto,
    description: 'Delete multiple resource',
  })
  multipleDelete(@Body() data: ResourceDeleteDto, @Headers() header) {
    return this.resourceService.multipleDelete(data, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Post('/multipleGet')
  @ApiBody({
    type: ResourceGetDto,
    description: 'Get multiple resource',
  })
  multipleGet(@Body() data: ResourceGetDto, @Headers() header) {
    return this.resourceService.multipleGet(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateResource] })
  @Patch('/multipleUpdate/by/data')
  @ApiBody({
    type: ResourceUpdateDto,
    description: 'update multiple resource',
  })
  multipleUpdate(@Body() data: ResourceUpdateDto, @Headers() header) {
    return this.resourceService.multipleUpdate(data, header);
  }

  @Roles({ roles: [SubRoles.CreateResource] })
  @ApiBody({
    type: CreateResourceDto,
    description: 'create a resource example ',
  })
  @Post('/resourceExample')
  async resourceExample(@Body() createResourceDto: any, @Headers() header) {
    return this.resourceService.resourceExample(createResourceDto, header);
  }

  @Roles({ roles: [SubRoles.CreateResource] })
  @ApiBody({
    type: CreateResourceDtoV2,
    description: 'create  Types ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Post('/createV2')
  async createV2(
    @Body() createResourceDto: any,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (createResourceDto['parent'] == undefined) {
      const pr = await isValidObject<CreateResourceDtoV2>(createResourceDto, CreateResourceDtoV2);
      return this.resourceService.createV2(pr, header);
    }
    const pr = await isValidFormData<CreateResourceDtoV2>(createResourceDto, 'parent', CreateResourceDtoV2);
    return this.resourceService.createV2(pr, header, files);
  }

  @Roles({ roles: [SubRoles.UpdateResource] })
  @Post('/resource/count/deduct/1/2/3')
  async updateResourceCount(@Body() identifierAmountDto: IdentifierAmountDto, @Headers() header) {
    return this.resourceService.updateResourceCount(identifierAmountDto.identifier, identifierAmountDto.amount, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('identifier/type/measurmentUnit/:id')
  @NoCache()
  getMeasurmentUnitOfResource(@Param('id') id: number, @Headers() header) {
    return this.resourceService.getMeasurmentUnitOfResource(id, header);
  }

  @Roles({ roles: [SubRoles.ReadResource] })
  @Get('identifier/type/:id')
  @NoCache()
  getTypeOfResource(@Param('id') id: number, @Headers() header) {
    return this.resourceService.getTypeOfResource(id, header);
  }
}

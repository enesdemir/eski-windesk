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
  UploadedFiles,
} from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import {
  ComponentDeleteDto,
  ComponentGetDto,
  ComponentGetDtoCode,
  CreateComponentDto,
  CreateComponentDtoArray,
  otherNodesObjProps,
} from '../dto/create.component.dto';
import {
  UpdateComponentDto,
  UpdateComponentStructureDto,
  BulkUpdateComponentStructureDto,
  BulkUpdateComponentInStructureToNewLocationDto,
  UpdateComponentInStructureToNewLocationDto,
} from '../dto/update.component.dto';
import { ComponentService } from '../services/component.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { PaginationParams, SearchParams } from '../dto/pagination.query';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Type } from 'class-transformer';
import { ImageGetDto } from '../dto/image-update.dto';
import { SubRoles } from 'src/common/const/roles.enum';
import { UpdateDesigoComponentProperty } from '../dto/update-desigo-component-property.dto';

@ApiTags('component')
@ApiBearerAuth('JWT-auth')
@Controller('component')
export class ComponentController {
  constructor(private readonly componentService: ComponentService) {}
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('')
  //@Unprotected()
  @NoCache()
  findNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.componentService.findNodesByRealm(header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/getByCode')
  @NoCache()
  getComponentByKey(@Query('key') key: string, @Headers() header) {
    return this.componentService.getComponentByKey(key, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/totalCount')
  //@Unprotected()
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @NoCache()
  findOneTotalCount(@Headers() header) {
    return this.componentService.findNodesTotalCount(header);
  }
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/relationArray/')
  //@Unprotected()
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @NoCache()
  getComponentRelationArray(@Headers() header) {
    return this.componentService.getComponentRelationArray(header);
  }
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/search')
  //@Unprotected()
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.componentService.findWithSearchString(header, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/searchByColumn')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.componentService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/search/order')
  //@Unprotected()
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.componentService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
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

    return this.componentService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/search/totalCount')
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.componentService.findWithSearchStringTotalCount(header, searchString);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.componentService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.componentService.findOneNode(key, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.componentService.findOneNodeById(id, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/type/:key')
  @NoCache()
  findOne(@Param('key') key: string, @Headers() header) {
    return this.componentService.findOneNode(key, header);
  }

  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Post('advancedSearch')
  findNodesWithAdvancedSearch(@Body() relationsPropsArray, @Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.componentService.findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  }

  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Post('advancedSearch/order')
  findNodesWithOrderByAdvancedSearch(
    @Body() relationsPropsArray,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.componentService.findNodesWithOrderByAdvancedSearch(
      relationsPropsArray,
      searchedStringTotalCount,
      neo4jQuery,
      header,
    );
  }

  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Post('advancedSearch/count')
  findNodesWithAdvancedSearchTotalCount(@Body() relationsPropsArray, @Headers() header) {
    return this.componentService.findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  }

  @ApiBody({
    type: CreateComponentDto,
    description: 'create  Types ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateAssetComponent] })
  @Post()
  async create(@Body() createComponentDto: any, @Headers() header, @UploadedFiles() files: Array<Express.Multer.File>) {
    if (createComponentDto['parent'] == undefined) {
      const pr = await isValidObject<CreateComponentDto>(createComponentDto, CreateComponentDto);
      return this.componentService.create(pr, header);
    }

    const pr = await isValidFormData<CreateComponentDto>(createComponentDto, 'parent', CreateComponentDto);
    return this.componentService.create(pr, header, files);
  }

  @Patch(':id')
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  async update(
    @Param('id') id: string,
    @Body() updateAssetDto: any,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (updateAssetDto['parent'] == undefined) {
      const pr = await isValidObject<UpdateComponentDto>(updateAssetDto, UpdateComponentDto);
      return this.componentService.update(id, pr, header);
    }

    const pr = await isValidFormData<UpdateComponentDto>(updateAssetDto, 'parent', UpdateComponentDto);
    return this.componentService.update(id, pr, header, files);
  }

  @Roles({ roles: [SubRoles.DeleteAssetComponent] })
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header) {
    return this.componentService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetComponent] })
  @Post('importWithExcel')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        buildingKey: {
          type: 'string',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single excel file',
  })
  @ApiConsumes('multipart/form-data')
  addComponentWithCobie(
    @UploadedFile() file: Express.Multer.File,
    @Headers() header: MainHeaderInterface,
    @Body('buildingKey') buildingKey: string,
  ) {
    return this.componentService.addComponentWithCobie(file, header, buildingKey);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Post('/excel/getComponents')
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="components.xlsx"')
  getComponentsExcel(@Res() res, @Body() body: ExportExcelDtoForType, @Headers() header: UserInformationInterface) {
    return this.componentService.getComponentsExcel(res, body, header);
  }

  @Post('/multipleGet')
  @ApiBody({
    type: ComponentGetDto,
    description: 'Get multiple component',
  })
  multipleGet(@Body() data: ComponentGetDto, @Headers() header) {
    return this.componentService.multipleGet(data, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetComponent] })
  @Post('/multipleCreator')
  @ApiBody({
    type: CreateComponentDtoArray,
    description: 'create  multiple components',
  })
  async multipleCreator(@Body() dtoArray: CreateComponentDtoArray, @Headers() header) {
    return this.componentService.multipleCreator(dtoArray.items, header);
  }

  @Roles({ roles: [SubRoles.DeleteAssetComponent] })
  @Delete('/multipleDelete/byId')
  @ApiBody({
    type: ComponentDeleteDto,
    description: 'Delete multiple component',
  })
  multipleDelete(@Body() data: ComponentDeleteDto, @Headers() header) {
    return this.componentService.multipleDelete(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Post('/update/mainProperty')
  @ApiBody({
    type: ImageGetDto,
    description: 'Update main property of image nodes',
  })
  updateMainPropertyOfImageNodes(@Body() data: ImageGetDto, @Headers() header) {
    return this.componentService.updateMainPropertyOfImageNodes(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Patch('/add/qrcode')
  addQrCodeToAllComponents(@Headers() header) {
    return this.componentService.addQrCodeToAllComponents(header);
  }

  @ApiBody({
    type: CreateComponentDto,
    description: 'create a component example',
  })
  @Roles({ roles: [SubRoles.CreateAssetComponent] })
  @Post('/componentExample')
  async componentExample(@Body() createComponentDto: CreateComponentDto, @Headers() header) {
    return this.componentService.componentExample(createComponentDto, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/sync/ComponentWithSystem')
  async getComponentsWithSystems(@Headers() header) {
    return this.componentService.getComponentsWithSystems(header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Post('/changeDesigoComponentProperty')
  async changeDesigoComponentProperty(
    @Headers() header,
    @Body() updateDesigoComponentPropertyDto: UpdateDesigoComponentProperty,
  ) {
    return this.componentService.changeDesigoComponentProperty(updateDesigoComponentPropertyDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Post('/update/component/structure')
  async updateComponentStructure(@Headers() header, @Body() updateComponentStructureDto: UpdateComponentStructureDto) {
    return this.componentService.updateComponentStructure(updateComponentStructureDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Post('/bulk/update/component/structure')
  async bulkUpdateComponentStructure(@Headers() header, @Body() bulkUpdateDto: BulkUpdateComponentStructureDto) {
    return this.componentService.bulkUpdateComponentStructure(bulkUpdateDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetComponent] })
  @Post('/bulk/update/component/structure/newLocation')
  async bulkUpdateComponentInStructureToNewLocation(
    @Headers() header,
    @Body() bulkUpdateDto: BulkUpdateComponentInStructureToNewLocationDto,
  ) {
    return this.componentService.bulkUpdateComponentInStructureToNewLocation(bulkUpdateDto, header);
  }

  @Post('/multipleGet/by/code')
  @ApiBody({
    type: ComponentGetDtoCode,
    description: 'Get multiple component by code',
  })
  multipleGetByCode(@Body() data: ComponentGetDtoCode, @Headers() header) {
    return this.componentService.multipleGetByCode(data, header);
  }
}

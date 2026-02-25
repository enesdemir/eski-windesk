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
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiGatewayTimeoutResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import {
  CreateSpareDto,
  CreateSpareDtoArr,
  otherNodesObjProps,
  SpareDeleteDto,
  SpareGetDto,
} from '../dto/create.spare.dto';
import { SpareAmountUpdateDto, SpareUpdateDto, UpdateSpareDto } from '../dto/update.spare.component.dto';
import { SpareService } from '../services/spare.service';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { PaginationParams, SearchParams } from '../dto/pagination.query';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { IdentifierAmountDto } from 'src/common/commonDto/identifier.amount.dto';
import { any } from 'joi';
import { CreateSpareInput, SpareAddToWareHouseInput, UpdateSpareInput } from 'src/graphql/gql-types';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('spare')
@ApiBearerAuth('JWT-auth')
@Controller('spare')
export class SpareController {
  constructor(private readonly spareService: SpareService) {}
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('')
  //@Unprotected()
  @NoCache()
  findNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.spareService.findNodesByRealm(header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadAssetComponent] })
  @Get('/getByCode')
  @NoCache()
  getSpareByKey(@Query('key') key: string, @Headers() header) {
    return this.spareService.getSpareByKey(key, header);
  }

  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/totalCount')
  //@Unprotected()
  @NoCache()
  findOneTotalCount(@Headers() header) {
    return this.spareService.findNodesTotalCount(header);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/relationArray/')
  //@Unprotected()
  @NoCache()
  getComponentRelationArray(@Headers() header) {
    return this.spareService.getSpareRelationArray(header);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/search')
  //@Unprotected()
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.spareService.findWithSearchString(header, neo4jQuery, searchString);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/searchByColumn')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.spareService.findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/search/order')
  //@Unprotected()
  @NoCache()
  findWithSearchStringOrderSearchedString(
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.spareService.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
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

    return this.spareService.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/search/totalCount')
  //@Unprotected()
  @NoCache()
  findWithSearchStringTotalCount(@Headers() header, @Query('searchString') searchString: string) {
    return this.spareService.findWithSearchStringTotalCount(header, searchString);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/searchByColumn/totalCount')
  //@Unprotected()
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.spareService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.spareService.findOneNodeById(id, header);
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('identifier/type/:id')
  @NoCache()
  getTypeOfSpare(@Param('id') id: number, @Headers() header) {
    return this.spareService.getTypeOfSpare(id, header);
  }

  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('identifier/type/measurmentUnit/:id')
  @NoCache()
  getMeasurmentUnitOfSpare(@Param('id') id: number, @Headers() header) {
    return this.spareService.getMeasurmentUnitOfSpare(id, header);
  }

  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Post('advancedSearch')
  findNodesWithAdvancedSearch(@Body() relationsPropsArray, @Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.spareService.findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  }

  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Post('advancedSearch/order')
  findNodesWithOrderByAdvancedSearch(
    @Body() relationsPropsArray,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchedStringTotalCount') searchedStringTotalCount: number,
    @Headers() header,
  ) {
    return this.spareService.findNodesWithOrderByAdvancedSearch(
      relationsPropsArray,
      searchedStringTotalCount,
      neo4jQuery,
      header,
    );
  }
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Post('advancedSearch/count')
  @ApiBody({
    type: [otherNodesObjProps],
    description: 'create  Types ',
  })
  findNodesWithAdvancedSearchTotalCount(@Body() relationsPropsArray, @Headers() header) {
    return this.spareService.findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  }
  //////////////////////////////////////////////////////// create, update ....////////////////////////////////////////////////////////////////////////
  @Roles({ roles: [SubRoles.CreateMaterial] })
  @Post()
  @ApiBody({
    type: CreateSpareDto,
    description: 'create  Spare ',
  })
  @UseInterceptors(AnyFilesInterceptor())
  async create(
    @Body() createSpareDto: CreateSpareDto,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (createSpareDto['parent'] == undefined) {
      const pr = await isValidObject<CreateSpareDto>(createSpareDto, CreateSpareDto);
      return this.spareService.createSpare(pr, header);
    }
    const pr = await isValidFormData<CreateSpareDto>(createSpareDto, 'parent', CreateSpareDto);
    return this.spareService.createSpare(pr, header, files);
  }

  @Roles({ roles: [SubRoles.CreateMaterial] })
  @Post('/multi')
  @ApiBody({
    type: CreateSpareDto,
    description: 'create  Multi Spare ',
  })
  multicreate(@Body() createSpares: CreateSpareDtoArr, @Headers() header) {
    return this.spareService.multicreate(createSpares.createSpareArr, header);
  }

  @Roles({ roles: [SubRoles.UpdateMaterial] })
  @Patch(':id')
  @UseInterceptors(AnyFilesInterceptor())
  async update(
    @Param('id') id: string,
    @Body() updateSpareDto: UpdateSpareDto,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (updateSpareDto['parent'] == undefined) {
      const pr = await isValidObject<UpdateSpareDto>(updateSpareDto, UpdateSpareDto);
      return this.spareService.updateSpare(id, pr, header);
    }
    const pr = await isValidFormData<UpdateSpareDto>(updateSpareDto, 'parent', UpdateSpareDto);
    return this.spareService.updateSpare(id, pr, header, files);
  }

  @Roles({ roles: [SubRoles.UpdateMaterial] })
  @Patch('/multi')
  async multiUpdate(@Body() spareUpdateDto: SpareUpdateDto, @Headers() header) {
    return this.spareService.multipleUpdate(spareUpdateDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateMaterial, SubRoles.UpdateWarehouse] })
  @Patch('/multipleUpdate/by/data')
  @ApiBody({
    type: SpareAmountUpdateDto,
    description: 'update multiple spare',
  })
  multipleUpdate(@Body() data: SpareAmountUpdateDto, @Headers() header) {
    const result = [];
    if (data?.updateSpareArr.length > 0) {
      data?.updateSpareArr.map((item) => {
        const input = { ...item.newData };
        const r = this.spareService.spareAddToWareHouse(item.id, input, header);
        result.push(r);
      });
    }
    return result;
  }

  @Roles({ roles: [SubRoles.DeleteMaterial] })
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header) {
    return this.spareService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.DeleteMaterial] })
  @Post('/multipleDelete/byId')
  @ApiBody({
    type: SpareDeleteDto,
    description: 'Delete multiple spare',
  })
  multipleDelete(@Body() data: SpareDeleteDto, @Headers() header) {
    return this.spareService.multipleDelete(data, header);
  }

  @Roles({ roles: [SubRoles.UpdateMaterial] })
  @Post('/spare/count/deduct/1/2/3')
  async spareCountDeduct(@Body() identifierAmountDto: IdentifierAmountDto, @Headers() header) {
    return this.spareService.updateSpareCount(identifierAmountDto.identifier, identifierAmountDto.amount, header);
  }
  /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  @Roles({ roles: [SubRoles.CreateMaterial] })
  @Post('importWithExcel')
  //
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
  addSpareWithCobie(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterface) {
    return this.spareService.addSpareWithCobie(file, header);
  }

  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Post('/excel/getSpares')
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="spares.xlsx"')
  getSparesExcel(@Res() res, @Body() body: ExportExcelDtoForType, @Headers() header) {
    return this.spareService.getSparesExcel(res, body, header);
  }

  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Post('/multipleGet')
  @ApiBody({
    type: SpareGetDto,
    description: 'Get multiple spare',
  })
  multipleGet(@Body() data: SpareGetDto, @Headers() header) {
    return this.spareService.multipleGet(data, header);
  }

  // @Patch('/multipleUpdate/by/data')
  //
  // @ApiBody({
  //   type:SpareUpdateDto,
  //   description:"update multiple spare"
  // })
  // multipleUpdate(@Body() data:SpareUpdateDto, @Headers() header){
  //   return this.spareService.multipleUpdate(data,header);
  // }

  // @Post('/spare/count/deduct/1/2/3')
  //
  // async spareCountDeduct(@Body() identifierAmountDto: IdentifierAmountDto, @Headers() header) {
  //   return this.spareService.updateSpareCount (identifierAmountDto.identifier, identifierAmountDto.amount, header);
  // }

  @ApiBody({
    type: any,
    description: 'create a spare example',
  })
  @Roles({ roles: [SubRoles.CreateMaterial] })
  @Post('/spareExample')
  async spareExample(@Body() createSpareDto: any, @Headers() header) {
    return this.spareService.spareExample(createSpareDto, header);
  }

  @NoCache()
  @Roles({ roles: [SubRoles.ReadMaterial] })
  @Get('/check/virtual/and/find/spare/:spareId')
  async checkVirtualAndFindSpare(@Param('spareId') id: string, @Headers() header) {
    return this.spareService.checkVirtualAndFindSpare(id, header);
  }
}

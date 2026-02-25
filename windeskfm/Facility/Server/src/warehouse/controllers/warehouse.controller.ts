import { Controller, Get, Param, Query, Headers, Post, Body, Put } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';
import {
  PaginationParams,
  SearchPaginationParams,
  SearchPaginationParamsDto,
  SearchParams,
} from 'src/common/dto/pagination.query';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { WareHouseService } from '../services/warehouse.service';
import { CreateWareHouseDto } from '../dto/create-warehouse.dto';
import {
  RollBackDeliveredOfResourceDto,
  RollBackDeliveredOfSpareDto,
  UpdateWareHouseDto,
  UpdateWareHouseMaterialDto,
  UpdateWareHouseReservedDeliveredMaterialDto,
} from '../dto/update-warehouse.dto';
import { FacilityPropsDto } from '../dto/create.relation.dto';
import {
  CheckMaterialExistenceDto,
  GetAMaterialCountInAllWareHouse,
  WareHouseGetByLabelDto,
  WareHouseGetDto,
} from '../dto/get-multiple-warehouse.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('warehouse')
@ApiBearerAuth('JWT-auth')
@Controller('warehouse')
export class WareHouseController {
  constructor(private readonly wareHouseService: WareHouseService) {}

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('')
  //@Unprotected()
   
  @NoCache()
  findOneByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.wareHouseService.findOneByRealm(header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/getAllMaterials/wareHouse/:id')
   
  @NoCache()
  getAllMaterialsOfWareHouse(@Param('id') id: string, @Headers() header) {
    return this.wareHouseService.getAllMaterialsOfWareHouse(id, header);
  }
  
  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/getAllMaterials/withPagination/wareHouse/:id')
   
  @NoCache()
  getAllMaterialsOfWareHouseWithPagination(
    @Param('id') id: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.wareHouseService.getAllMaterialsOfWareHouseWithPagination(id, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/getAllMaterials/totalCount/wareHouse/:id')
   
  @NoCache()
  getAllMaterialsOfWareHouseWithPaginationTotalCount(@Param('id') id: string, @Headers() header) {
    return this.wareHouseService.getAllMaterialsOfWareHouseWithPaginationTotalCount(id, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/getAllMaterialsByLabel/wareHouse')
   
  @ApiBody({
    type: WareHouseGetByLabelDto,
    description: 'Get materials of wareHouse by label',
  })
  getAllMaterialsOfWareHouseByLabel(
    @Body() data: WareHouseGetByLabelDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.wareHouseService.getAllMaterialsOfWareHouseByLabel(data, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/findOne/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.wareHouseService.findOneNodeById(id, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/getAll/wareHouses')
  @NoCache()
  findAllWareHouses(@Headers() header) {
    return this.wareHouseService.findAllWareHouses(header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/searchByColumn')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringByColumn(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.wareHouseService.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/searchByColumn/totalCount')
   
  @NoCache()
  findWithSearchStringByColumnTotalCOunt(@Headers() header, @Query() searchParams: SearchParams) {
    const { searchColumn, searchType, searchString } = searchParams;
    return this.wareHouseService.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('multi/searchByColumn')
  //@Unprotected()
   
  @ApiBody({
    type: SearchPaginationParamsDto,
    description: 'find by column',
  })
  @NoCache()
  multıFindWithSearchStringByColumn(@Headers() header, @Body() searchPaginationParamsDto: SearchPaginationParamsDto) {
    return this.wareHouseService.multiFindWithSearchStringByColumn(header, searchPaginationParamsDto);
  }

  @Roles({ roles: [SubRoles.CreateWarehouse] })
  @Post('create')
  //@Unprotected()
   
  @ApiBody({
    type: CreateWareHouseDto,
    description: 'create a warehouse',
  })
  @NoCache()
  create(@Headers() header, @Body() createWareHouseDto: CreateWareHouseDto) {
    return this.wareHouseService.create(createWareHouseDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse] })
  @Put('update/:id')
  //@Unprotected()
   
  @ApiBody({
    type: UpdateWareHouseDto,
    description: 'update a warehouse',
  })
  @NoCache()
  update(@Param('id') id: string, @Headers() header, @Body() updateWareHouseDto: UpdateWareHouseDto) {
    return this.wareHouseService.update(id, updateWareHouseDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse] }) 
  @Post('addWareHouseLocation/:id')
  //@Unprotected()
   
  @ApiBody({
    type: FacilityPropsDto,
    description: 'add warehouse location',
  })
  @NoCache()
  addWareHouseLocation(@Param('id') id: string, @Body() facilityPropsDto: FacilityPropsDto, @Headers() header) {
    return this.wareHouseService.addWareHouseLocation(id, facilityPropsDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse] }) 
  @Put('updateWareHouseLocation/:id')
  //@Unprotected()
   
  @ApiBody({
    type: FacilityPropsDto,
    description: 'update warehouse location',
  })
  @NoCache()
  updateWareHouseLocation(@Param('id') id: string, @Body() facilityPropsDto: FacilityPropsDto, @Headers() header) {
    return this.wareHouseService.updateWareHouseLocation(id, facilityPropsDto, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] }) 
  @Get('/getWareHousesByUserReferenceId/:referenceId')
  @NoCache()
  getWareHousesByUserReferenceId(
    @Param('referenceId') referenceId: string,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.wareHouseService.getWareHousesByUserReferenceId(referenceId, neo4jQuery, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/get/WareHouses/By/Spare/ReferenceId/:referenceId')
  @NoCache()
  getWareHousesBySpareReferenceId(@Param('referenceId') referenceId: string, @Headers() header) {
    return this.wareHouseService.getWareHousesBySpareReferenceId(referenceId, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/multipleGet')
   
  @ApiBody({
    type: WareHouseGetDto,
    description: 'Get multiple wareHouse',
  })
  multipleGet(@Body() data: WareHouseGetDto, @Headers() header) {
    return this.wareHouseService.multipleGet(data, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/getAllHistoryOfMaterial/:id/:wareHouseId')
   
  @NoCache()
  // @ApiBody({
  //   type:WareHouseGetDto,
  //   description:"Get multiple wareHouse"
  // })
  getAllHistoryOfMaterial(@Param('id') id: string, @Param('wareHouseId') wareHouseId: string, @Headers() header) {
    return this.wareHouseService.getAllHistoryOfMaterial(id, wareHouseId, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/materials/search/:wareHouseId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchString(
    @Headers() header,
    @Param('wareHouseId') wareHouseId: string,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
    return this.wareHouseService.findMaterialsWithSearchString(header, wareHouseId, neo4jQuery, searchString);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Get('/materials/search/totalCount/:wareHouseId')
  //@Unprotected()
   
  @NoCache()
  findWithSearchStringTotalCount(
    @Headers() header,
    @Param('wareHouseId') wareHouseId: string,
    @Query('searchString') searchString: string,
  ) {
    return this.wareHouseService.findMaterialsWithSearchStringTotalCount(header, wareHouseId, searchString);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateMaterial] })
  @Post('/materials/update')
  //@Unprotected()
  @ApiBody({
    type: UpdateWareHouseMaterialDto,
    description: 'update WareHouse Materials, used instead of kafka temporary',
  })
   
  @NoCache()
  async updateWareHouseMaterial(@Headers() header, @Body() updateWareHouseMaterialDto: UpdateWareHouseMaterialDto) {
    return await this.wareHouseService.updateWareHouseMaterial(updateWareHouseMaterialDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateResource], })
  @Post('/materials/update/for/resource')
  //@Unprotected()
  @ApiBody({
    type: UpdateWareHouseMaterialDto,
    description: 'update WareHouse Materials, used instead of kafka temporary',
  })
  @NoCache()
  async updateWareHouseMaterialForResource(
    @Headers() header,
    @Body() updateWareHouseMaterialDto: UpdateWareHouseMaterialDto,
  ) {
    return await this.wareHouseService.updateWareHouseMaterialForResource(updateWareHouseMaterialDto, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/materials/check-existence')
  //@Unprotected()
  @ApiBody({
    type: [CheckMaterialExistenceDto],
    description: 'check if required amount of materials exist in warehouse',
  })
   
  @NoCache()
  async checkMaterialExistenceInWareHouse(
    @Headers() header,
    @Body() checkMaterialExistenceDto: CheckMaterialExistenceDto[],
  ) {
    return await this.wareHouseService.checkMaterialExistenceInWareHouse(checkMaterialExistenceDto, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/materials/check-existence/for/resource')
  //@Unprotected()
  @ApiBody({
    type: [CheckMaterialExistenceDto],
    description: 'check if required amount of materials exist in warehouse',
  })
  @NoCache()
  async checkMaterialExistenceInWareHouseForResource(
    @Headers() header,
    @Body() checkMaterialExistenceDto: CheckMaterialExistenceDto[],
  ) {
    return await this.wareHouseService.checkMaterialExistenceInWareHouseForResource(checkMaterialExistenceDto, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/material/all-warehouses')
  //@Unprotected()
  @ApiBody({
    type: GetAMaterialCountInAllWareHouse,
    description: 'get Materials stored WareHouses',
  })
   
  @NoCache()
  async getMaterialCountInAllWareHouses(
    @Headers() header,
    @Body() getAMaterialCountInAllWareHouse: GetAMaterialCountInAllWareHouse,
  ) {
    console.log({ getAMaterialCountInAllWareHouse });

    return await this.wareHouseService.getMaterialInAllWareHouses(getAMaterialCountInAllWareHouse);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateMaterial] })
  @Post('/materials/deliveredReserved')
  //@Unprotected()
  @ApiBody({
    type: UpdateWareHouseReservedDeliveredMaterialDto,
    description: 'update delivered / reserved materials relations to warehouse',
  })
   
  @NoCache()
  async updateDeliveredReservedMaterial(
    @Headers() header,
    @Body() updateWareHouseReservedDeliveredMaterialDto: UpdateWareHouseReservedDeliveredMaterialDto,
  ) {
    return await this.wareHouseService.updateDeliveredReservedMaterialWareHouse(
      updateWareHouseReservedDeliveredMaterialDto,
      header,
    );
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateResource] })
  @Post('/materials/deliveredReserved/for/resource')
  //@Unprotected()
  @ApiBody({
    type: UpdateWareHouseReservedDeliveredMaterialDto,
    description: 'update delivered / reserved materials relations to warehouse',
  })
  @NoCache()
  async updateDeliveredReservedMaterialWareHouseForResource(
    @Headers() header,
    @Body() updateWareHouseReservedDeliveredMaterialDto: UpdateWareHouseReservedDeliveredMaterialDto,
  ) {
    return await this.wareHouseService.updateDeliveredReservedMaterialWareHouseForResource(
      updateWareHouseReservedDeliveredMaterialDto,
      header,
    );
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateMaterial] })
  @Post('/materials/deliveredReserved/material/rollBack')
  //@Unprotected()
  @ApiBody({
    type: RollBackDeliveredOfSpareDto,
    description: 'update  reserved materials rollback',
  })
   
  @NoCache()
  async rollBackDeliveredOfSpare(@Headers() header, @Body() rollBackDeliveredOfSpareDto: RollBackDeliveredOfSpareDto) {
    return await this.wareHouseService.rollBackDeliveredOfSpare(rollBackDeliveredOfSpareDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateWarehouse,SubRoles.UpdateResource] })
  @Post('/materials/deliveredReserved/material/rollBack/for/resource')
  //@Unprotected()
  @ApiBody({
    type: RollBackDeliveredOfResourceDto,
    description: 'update  reserved materials rollback',
  })
  @NoCache()
  async rollBackDeliveredOfResource(
    @Headers() header,
    @Body() rollBackDeliveredOfSpareDto: RollBackDeliveredOfResourceDto,
  ) {
    return await this.wareHouseService.rollBackDeliveredOfResource(rollBackDeliveredOfSpareDto, header);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] })
  @Post('/material/all-warehouses/forResource')
  //@Unprotected()
  @ApiBody({
    type: GetAMaterialCountInAllWareHouse,
    description: 'get Materials stored WareHouses',
  })
  @NoCache()
  async getMaterialInAllWareHousesForResource(
    @Headers() header,
    @Body() getAMaterialCountInAllWareHouse: GetAMaterialCountInAllWareHouse,
  ) {
    console.log({ getAMaterialCountInAllWareHouse });

    return await this.wareHouseService.getMaterialInAllWareHousesForResource(getAMaterialCountInAllWareHouse);
  }

  @Roles({ roles: [SubRoles.ReadWarehouse] }) 
  @Get('/get/WareHouses/By/Resource/ReferenceId/:referenceId')
  @NoCache()
  getWareHousesByResourceReferenceId(@Param('referenceId') referenceId: string, @Headers() header) {
    return this.wareHouseService.getWareHousesByResourceReferenceId(referenceId, header);
  }
}

import { Body, Controller, Post, Headers, Get, Query, Param, Delete, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';

import { Roles } from 'nest-keycloak-connect';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateConsumptionHeadersDto } from '../dto/create.consumption.header.dto';
import { CreateConsumptionMaterialDto } from '../dto/create.consumption.material.dto';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';
import { UpdateConsumptionHeadersDto } from '../dto/update.consumption.header.dto';

import { ConsumptionService } from '../services/consumption.service';

@ApiTags('Consumption')
@ApiBearerAuth('JWT-auth')
@Controller('consumption')
export class ConsumptionController {
  constructor(private readonly consumptionService: ConsumptionService) {}

   
  @ApiBody({
    type: CreateConsumptionHeadersDto,
    description: 'create  Types ',
  })
  @Post()
  createHeader(@Body() createConsumptionHeadersDto: CreateConsumptionHeadersDto, @Headers() header) {
    return this.consumptionService.create(createConsumptionHeadersDto, header);
  }

   
  @ApiBody({
    type: CreateConsumptionMaterialDto,
    description: 'Store User structure',
  })
  @Post('/materialProcess/:headerId')
  materialProcess(
    @Body() createMaterialDto: CreateConsumptionMaterialDto,
    @Param('headerId') headerId: string,
    @Headers() header,
  ) {
    return this.consumptionService.materialProcess(headerId, createMaterialDto, header);
  }

   
  @Post('/consumptionRequest/:headerId')
  consumption(@Param('headerId') headerId: string, @Headers() header) {
    return this.consumptionService.consumption(headerId, header);
  }

  @Patch(':headerId')
  @NoCache()
   
  update(@Param('headerId') headerId: string, @Body() updateAssetDto: UpdateConsumptionHeadersDto, @Headers() header) {
    return this.consumptionService.updateHeader(headerId, updateAssetDto, header);
  }

  @Get('')
  //@Unprotected()
   
  @NoCache()
  findHeadersNodesByRealm(@Headers() header) {
    return this.consumptionService.findHeadersNodesByRealm(header);
  }

  @Get('/material/:headerId')
  //@Unprotected()
   
  @NoCache()
  findMaterialsNodesByHeadersId(@Headers() header, @Param('headerId') headerId: string) {
    return this.consumptionService.findMaterialsNodesByHeadersId(headerId, header);
  }

  @Delete('/header/:headerId/')
   
  removeHeader(@Param('headerId') headerId: string, @Headers() header) {
    return this.consumptionService.removeHeader(headerId, header);
  }

  @Post('/getStoredInNodesFromWareHouse')
  //@Unprotected()
   
  @ApiBody({
    type: GetStoredInNodesDto,
    description: 'create  Types ',
  })
  getStoredInNodesFromWareHouse(
    @Body() data: GetStoredInNodesDto,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
  ) {
    return this.consumptionService.getStoredInNodesFromWareHouse(data, neo4jQuery, header);
  }
}

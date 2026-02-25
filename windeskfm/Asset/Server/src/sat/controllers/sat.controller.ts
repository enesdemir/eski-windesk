import { Body, Controller, Post, Headers, Get, Query, Param, Delete, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';

import { Roles } from 'nest-keycloak-connect';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateHeadersDto } from '../dto/create.header.dto';

import { UpdateHeadersDto } from '../dto/update.header.dto';
import { SatService } from '../services/sat.service';
import { SatResponseDto } from '../dto/sat.response.dto';
import { CreateOrderMaterialDto } from '../dto/create.order.material.dto';
import { DeleteSatRequestDto } from '../dto/delete.sat.request.dto';
import { UpdateSatRequestDto } from '../dto/update.sat.request.dto';

@ApiTags('SAT')
@ApiBearerAuth('JWT-auth')
@Controller('sat')
export class SatController {
  constructor(private readonly satService: SatService) {}

   
  @ApiBody({
    type: CreateHeadersDto,
    description: 'create  Types ',
  })
  @Post()
  createHeader(@Body() createTypesDto: CreateHeadersDto, @Headers() header) {
    return this.satService.create(createTypesDto, header);
  }

   
  @ApiBody({
    type: CreateOrderMaterialDto,
    description: 'Store User structure',
  })
  @Post('/material/:headerId')
  createOrderMaterial(
    @Body() createMaterialDto: CreateOrderMaterialDto,
    @Param('headerId') headerId: string,
    @Headers() header,
  ) {
    return this.satService.createMaterialForHeaders(headerId, createMaterialDto, header);
  }

   
  @Post('/createSatRequest/:headerId')
  createSatRequest(@Param('headerId') headerId: string, @Headers() header) {
    return this.satService.createSatRequest(headerId, header);
  }

   
  @Post('/deleteSatRequest/:headerId')
  deleteSatRequest(
    @Param('headerId') headerId: string,
    @Body() deleteSatRequestDto: DeleteSatRequestDto,
    @Headers() header,
  ) {
    return this.satService.deleteSatRequest(headerId, deleteSatRequestDto, header);
  }

   
  @Post('/updateSatRequest')
  updateSatRequest(@Body() updateSatRequestDto: UpdateSatRequestDto, @Headers() header) {
    return this.satService.updateSatRequest(updateSatRequestDto, header);
  }

  @Get('')
  //@Unprotected()
   
  @NoCache()
  findHeadersNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.satService.findHeadersNodesByRealm(header, neo4jQuery);
  }

  @Delete('/material/:headerId/:materialId')
   
  removeMaterial(@Param('headerId') headerId: string, @Param('materialId') materialId: string, @Headers() header) {
    return this.satService.removeMaterial(headerId, materialId, header);
  }

  @Delete('/header/:headerId/')
   
  removeHeader(@Param('headerId') headerId: string, @Headers() header) {
    return this.satService.removeHeader(headerId, header);
  }

  @Get('/material/:headerId')
  //@Unprotected()
   
  @NoCache()
  findMaterialsNodesByHeadersId(
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
    @Param('headerId') headerId: string,
  ) {
    return this.satService.findMaterialsNodesByHeadersId(headerId, neo4jQuery, header);
  }

  @Patch(':headerId')
  @NoCache()
   
  update(@Param('headerId') headerId: string, @Body() updateAssetDto: UpdateHeadersDto, @Headers() header) {
    return this.satService.updateHeader(headerId, updateAssetDto, header);
  }

   
  @Post('/order/response/')
  satResult(@Body() satResponseDto: SatResponseDto, @Headers() header) {
    return this.satService.orderResponse(satResponseDto, header);
  }
}

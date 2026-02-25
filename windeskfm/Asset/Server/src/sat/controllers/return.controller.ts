import { Body, Controller, Post, Headers, Get, Query, Param, Delete, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';

import { Roles } from 'nest-keycloak-connect';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateReturnHeadersDto } from '../dto/create.return.header.dto';
import { CreateReturnMaterialDto } from '../dto/create.return.material.dto';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';
import { UpdateReturnHeadersDto } from '../dto/update.return.header.dto';

import { ReturnService } from '../services/return.service';

@ApiTags('Return')
@ApiBearerAuth('JWT-auth')
@Controller('return')
export class ReturnController {
  constructor(private readonly returnService: ReturnService) {}

   
  @ApiBody({
    type: CreateReturnHeadersDto,
    description: 'create  Types ',
  })
  @Post()
  createHeader(@Body() createReturnHeadersDto: CreateReturnHeadersDto, @Headers() header) {
    return this.returnService.create(createReturnHeadersDto, header);
  }

   
  @ApiBody({
    type: CreateReturnMaterialDto,
    description: 'Store User structure',
  })
  @Post('/materialProcess/:headerId')
  materialProcess(
    @Body() createMaterialDto: CreateReturnMaterialDto,
    @Param('headerId') headerId: string,
    @Headers() header,
  ) {
    return this.returnService.materialProcess(headerId, createMaterialDto, header);
  }

   
  @Post('/returnRequest/:headerId')
  returnRequest(@Param('headerId') headerId: string, @Headers() header) {
    return this.returnService.returnRequest(headerId, header);
  }

  @Patch(':headerId')
  @NoCache()
   
  update(@Param('headerId') headerId: string, @Body() updateAssetDto: UpdateReturnHeadersDto, @Headers() header) {
    return this.returnService.updateHeader(headerId, updateAssetDto, header);
  }

  @Get('')
  //@Unprotected()
   
  @NoCache()
  findHeadersNodesByRealm(@Headers() header) {
    return this.returnService.findHeadersNodesByRealm(header);
  }

  @Get('/material/:headerId')
  //@Unprotected()
   
  @NoCache()
  findMaterialsNodesByHeadersId(@Headers() header, @Param('headerId') headerId: string) {
    return this.returnService.findMaterialsNodesByHeadersId(headerId, header);
  }

  @Delete('/header/:headerId/')
   
  removeHeader(@Param('headerId') headerId: string, @Headers() header) {
    return this.returnService.removeHeader(headerId, header);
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
    return this.returnService.getStoredInNodesFromWareHouse(data, neo4jQuery, header);
  }
}

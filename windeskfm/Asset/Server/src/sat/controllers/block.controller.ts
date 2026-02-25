import { Body, Controller, Post, Headers, Get, Query, Param, Delete, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';

import { Roles } from 'nest-keycloak-connect';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { CreateBlockHeadersDto } from '../dto/create.block.header.dto';

import { UpdateBlockHeadersDto } from '../dto/update.block.header.dto';
import { BlockService } from '../services/block.service';
import { SatResponseDto } from '../dto/sat.response.dto';
import { CreateBlockMaterialDto } from '../dto/create.block.material.dto';
import { DeleteBlockRequestDto } from '../dto/delete.block.request.dto';

@ApiTags('Block')
@ApiBearerAuth('JWT-auth')
@Controller('block')
export class BlockController {
  constructor(private readonly blockService: BlockService) {}

   
  @Post('/createBlockRequest/:headerId')
  createBlockRequest(@Param('headerId') headerId: string, @Headers() header) {
    return this.blockService.createBlockRequest(headerId, header);
  }

   
  @Post('/deleteBlockRequest/:headerId')
  deleteBlockRequest(
    @Param('headerId') headerId: string,
    @Body() deleteBlockRequestDto: DeleteBlockRequestDto,
    @Headers() header,
  ) {
    return this.blockService.deleteBlockRequest(headerId, deleteBlockRequestDto, header);
  }

   
  @ApiBody({
    type: CreateBlockHeadersDto,
    description: 'create  Types ',
  })
  @Post()
  createHeader(@Body() createblockHeadersDto: CreateBlockHeadersDto, @Headers() header) {
    return this.blockService.create(createblockHeadersDto, header);
  }

   
  @ApiBody({
    type: CreateBlockMaterialDto,
    description: 'Store User structure',
  })
  @Post('/material/:headerId')
  createOrderMaterial(
    @Body() createMaterialDto: CreateBlockMaterialDto,
    @Param('headerId') headerId: string,
    @Headers() header,
  ) {
    return this.blockService.createMaterialForHeaders(headerId, createMaterialDto, header);
  }

   
  @ApiBody({
    type: CreateBlockMaterialDto,
    description: 'Store User structure',
  })
  @Post('/materialProcess/:headerId')
  materialProcess(
    @Body() createMaterialDto: CreateBlockMaterialDto,
    @Param('headerId') headerId: string,
    @Headers() header,
  ) {
    return this.blockService.materialProcess(headerId, createMaterialDto, header);
  }

  @Patch(':headerId')
  @NoCache()
   
  update(@Param('headerId') headerId: string, @Body() updateAssetDto: UpdateBlockHeadersDto, @Headers() header) {
    return this.blockService.updateHeader(headerId, updateAssetDto, header);
  }

  @Get('')
  //@Unprotected()
   
  @NoCache()
  findHeadersNodesByRealm(@Query() neo4jQuery: PaginationParams, @Headers() header) {
    return this.blockService.findHeadersNodesByRealm(header, neo4jQuery);
  }

  @Get('/material/:headerId')
  //@Unprotected()
   
  @NoCache()
  findMaterialsNodesByHeadersId(
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
    @Param('headerId') headerId: string,
  ) {
    return this.blockService.findMaterialsNodesByHeadersId(headerId, neo4jQuery, header);
  }

  @Delete('/header/:headerId/')
   
  removeHeader(@Param('headerId') headerId: string, @Headers() header) {
    return this.blockService.removeHeader(headerId, header);
  }
}

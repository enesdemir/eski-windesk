import { Body, Controller, Post, Headers, Get, Query, Param, Delete, Patch, HttpException, HttpStatus, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { SapService } from './sap.service';
import { SapResponseDto } from './dto/sap.response.dto';
import { CreateSpareTypeDto } from './dto/create.spare.type.dto';
import { CreateResourceTypeDto } from './dto/create.resource.type.dto';
import { CreateMaterialDto, TypeGetDto, TypeGetObject } from './dto/create.material.dto';
import { TypeSuperSet, TypeSuperSetEnum } from 'src/common/const/classname.enum';
import { CreateBlockMaterialDto } from './dto/create.block.material.dto';
import { CreateSapSatRequestDto } from './dto/create.sat.request.dto';
import { DeleteSapSatRequestDto, DeleteSapSatRequestObj } from './dto/delete.sat.request.dto';
import { UpdateSapSatMaterialDto } from './dto/update.sat.material.dto';
import { SearchParams } from 'src/common/dto/pagination.query';
import { MaterialConsumptionDto } from './dto/material.consumption.dto';
import { Data } from './dto/create.structure.dto';
import { CustomRoles } from 'src/common/keycloak/roles.decorator';
import { SubRoles } from 'src/common/const/roles.enum';
import { env } from 'process';
//import { CustomRoles } from 'src/common/keycloak/roles.decorator';

async function basicAuth(auth: string) {
    try { 
     if (!auth) {
      throw new Error('auhtecation error');
     }
    const parts = auth.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'basic') {
       throw new Error('auhtecation error');
    }
    const decoded = Buffer.from(parts[1], 'base64').toString('utf-8');
    const idx = decoded.indexOf(':');
    if (idx === -1) {
      throw new Error("auhtecation error");
    }
    const username = decoded.split(":")[0];
    const password = decoded.split(":")[1];

    const fetch = require('node-fetch');
      const response = await fetch(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'password',
        client_id: process.env.KEYCLOAK_CLIENT_ID,
        client_secret: process.env.KEYCLOAK_CLIENT_SECRET,
        username: username,
        password: password
      })
    });
    
    if (response.ok)
     {
       const autData = await response.json();
      return autData
    } else {      
       throw new Error("auhtecation error");;
      }

   }
   catch (error){
     const e = error?.message;
    
     throw new HttpException("auhtecation error", HttpStatus.BAD_REQUEST)
   }
}

@ApiTags('SAP')
@ApiBearerAuth('JWT-auth')
@Controller('sap')
export class SapController {
  constructor(private readonly sapService: SapService) {}

  @Get('/types')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  @ApiQuery({ name: 'superSet', enum: TypeSuperSetEnum })
  findTypesBySupersetByRealm(
    @Query('superSet') superSet: TypeSuperSet,
    @Query() neo4jQuery: PaginationParams,
    @Headers() header,
   
  ) {
    return this.sapService.findTypesBySuperset(superSet, neo4jQuery, header);
  }

  @Get('/stockInformation/:typeCode')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  sapStockInformation(
    @AuthenticatedUser() user ,
    @Param('typeCode') typeCode:string,
    @Headers() header,
   
  ) {
    header['user']=user.preferred_username
    
    return this.sapService.sapStockInformation(typeCode,header);
  }

  //@Roles({ roles: [UserRoles.COMPONENT_VIEW] })
  @Post('types/identifier/')
  @NoCache()
  findTypeNodeById(@AuthenticatedUser() user ,@Body() typeGetObject:TypeGetObject, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.findTypeNodeById(typeGetObject, header);
  }

  @Post('/types/multipleGet')
  //@Roles({ roles: [UserRoles.COMPONENT_VIEW] })
  @ApiBody({
    type:TypeGetDto,
    description:"Get multiple spare"
  })
  typeMultipleGet(@AuthenticatedUser() user ,@Body() data:TypeGetDto, @Headers() header){
 header['user']=user.preferred_username
    return this.sapService.typeMultipleGet(data, header);
  }
  @Get('types/search/totalCount')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  findTypeWithSearchStringTotalCount(@AuthenticatedUser() user ,@Headers() header, @Query('searchString') searchString: string) {
 header['user']=user.preferred_username
    return this.sapService.findTypeWithSearchStringTotalCount(header, searchString);
  }

  @Get('types/search')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  findTypeWithSearchString(
    @AuthenticatedUser() user ,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
  ) {
 header['user']=user.preferred_username
    return this.sapService.findTypeWithSearchString(header, neo4jQuery, searchString);
  }

  @Get('types/searchByColumn/totalCount')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  findTypeWithSearchStringByColumnTotalCOunt(@AuthenticatedUser() user ,@Headers() header, @Query() searchParams: SearchParams) {
 header['user']=user.preferred_username
    const { searchColumn, searchType, searchString } = searchParams;
    return this.sapService.findTypeWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  @Get('types/searchByColumn')
  //@Unprotected()
  //@Roles({ roles: [UserRoles.TYPE_VIEW] })
  @NoCache()
  findTypeWithSearchStringByColumn(
    @AuthenticatedUser() user ,
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;
 header['user']=user.preferred_username
    return this.sapService.findTypeWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType);
  }


  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: CreateBlockMaterialDto,
    description: 'create  Types ',
  })
  @Post('/blockMaterial')
  sapCreateBlockForMaterialRequest( @AuthenticatedUser() user ,@Body() createBlockMaterialDto: CreateBlockMaterialDto, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.createBlockMaterialRequest(createBlockMaterialDto, header);
  }

  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: CreateSapSatRequestDto,
    description: 'create  Types ',
  })
  @Post('/createSatRequest')
  createSatRequest(@AuthenticatedUser() user ,@Body() createSapSatRequestDto: CreateSapSatRequestDto, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.createSatRequest(createSapSatRequestDto, header);
  }

  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: UpdateSapSatMaterialDto,
    description: 'create  Types ',
  })
  @Patch('/updateSatMaterials')
  updateSatMaterialRequest(@AuthenticatedUser() user ,@Body() updateSapSatMaterialDto: UpdateSapSatMaterialDto, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.updateSatMaterialRequest(updateSapSatMaterialDto, header);
  }

  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: DeleteSapSatRequestDto,
    description: 'create  Types ',
  })
  @Post('/deleteSatRequest')
  deleteSatRequest(@AuthenticatedUser() user ,@Body() deleteSapSatRequestDto: DeleteSapSatRequestDto, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.deleteSatRequest(deleteSapSatRequestDto, header);
  }


  @Post('/createSpareType')
  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  createSpareType(@AuthenticatedUser() user ,@Body() createSpareTypeDto: CreateSpareTypeDto, @Headers() header) {
 header['user']=user.preferred_username
    return this.sapService.createSpareType(createSpareTypeDto, header);
  }

  @Post('/createResourceType')
  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  createType(@AuthenticatedUser() user ,@Body() createResourceTypeDto: CreateResourceTypeDto, @Headers() header) {
  header['user']=user.preferred_username
    return this.sapService.createResourceType(createResourceTypeDto, header);
  }

  @Post('/createMaterial')
  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  createMaterial(@AuthenticatedUser() user ,@Body() createSpareDto: CreateMaterialDto, @Headers() header) {
  header['user']=user.preferred_username
    return this.sapService.createMaterial(createSpareDto, header);
  }


  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @Post('/order/test/:headerId')
  orderRequest(@Param('headerId') headerId: string, @Headers() header) {
    return this.sapService.orderRequest(headerId, header);
  }

  //@Roles({ roles: ['sap_post'] })
  @Post('/order/response/')
  sapResult(@Body() sapResponseDto: SapResponseDto, @Headers() header) {
    return this.sapService.orderResponse(sapResponseDto, header);
  }


  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: MaterialConsumptionDto,
    description: 'material consumption',
  })
  @Post('/materialConsumption')
  materialConsumption(@AuthenticatedUser() user ,@Body() data: MaterialConsumptionDto, @Headers() header) {
  header['user']=user.preferred_username
    return this.sapService.materialConsumption(data, header);
  }

  //@Roles({ roles: [UserRoles.TYPE_CREATE] })
  @ApiBody({
    type: TypeGetObject,
    description: 'get history of material',
  })
  @Post('/getHistoryOfMaterial')
  getHistoryOfMaterial(@AuthenticatedUser() user ,@Body() data:TypeGetObject, @Headers() header) {
  header['user']=user.preferred_username
    return this.sapService.getHistoryOfMaterial(data, header);
  }

  

  // @ApiBody({
  //   description: 'create structure',
  //   type: Data,
  // })
  // @CustomRoles(SubRoles.CreateArchitecture)
  // @Post('/create/structure')
  // async create(@AuthenticatedUser() user ,@Body() data: Data, @Headers() header) {
  // header['user']=user.preferred_username
  //   return  await this.sapService.create(data, header);
  // }



  @ApiBody({
  description: 'create structure',
  type: Data,
  })
  
  @Unprotected()
  @Post('/create/structure')
 
  async create(@Body() data: Data, @Headers() header) {
    try { 
     if (!header?.authorization) {
      //throw new Error('auhtecation error');
      throw new HttpException('auhtecation error', HttpStatus.BAD_REQUEST)
     }
     
    const response:any = await basicAuth(header?.authorization);

      return  await this.sapService.create(data, header);
   
   }
   catch (error){
    throw new BadRequestException('Authentication error');
       }
  } 
}

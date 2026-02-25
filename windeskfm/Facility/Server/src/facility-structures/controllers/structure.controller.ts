import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  UseInterceptors,
  UploadedFile,
  Res,
  Header,
  Query,
  UploadedFiles,
} from '@nestjs/common';
import { StructureService } from '../services/structure.service';

import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { NoCache } from '@signumtte/ifmcommon';

import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ExportExcelDto } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { LabelsDto } from '../dto/asset.relation.dto';
import { IdentifierLabelDto, IdentifierLabelDtoV2 } from 'src/common/commonDto/identifier.label.dto';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { StructureGetDto, StructureGetObject } from '../dto/get-multiple-structure.dto';
import { SpaceParentGetArrayDto } from '../dto/get-parent-of-spaces.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SearchByIdDto, SearchStructureByIdObject } from '../dto/searchById.types.dto';
import { string } from 'joi';
import { UpdateStructureMaterialDto } from '../dto/update.material.dto';

import { Roles, Unprotected } from 'nest-keycloak-connect';

import { UseGuards } from '@nestjs/common';
import { KeycloakRolesAndGuard, KeycloakRolesOrGuard } from 'src/common/keycloak/keycloak-roles.guard';
import { CustomRoles } from 'src/common/keycloak/roles.decorator';
import { SubRoles } from 'src/common/const/roles.enum';
import { FacilityStructureInput, SpaceBlockDivideInput } from 'src/graphql/gql-types';

@ApiTags('structure')
@ApiBearerAuth('JWT-auth')
@Controller('structure')
export class StructureController {
  constructor(private readonly facilityStructuresService: StructureService) {}

  @Post('/getKey')
  @NoCache()
  getKey(@Body('buildingNames') buildingNames: string[], @Headers() header) {
    return this.facilityStructuresService.getKey(buildingNames);
  }
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/findOne')
  findOneNodeById(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    const { language, realm } = header;
    const { identifier: id, label } = identifierLabelDto;

    return this.facilityStructuresService.findOneNodeById(id, label, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/searchLimitedById')
  @ApiBody({
    type: SearchByIdDto,
    description: 'search  Structures ',
  })
  findWithLimitedIdSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Body() searchIdArray: SearchByIdDto,
  ) {
    return this.facilityStructuresService.findWithLimitedIdSearchString(
      header,
      searchIdArray,
      neo4jQuery,
      searchString,
    );
  }

  @ApiQuery({
    type: string,
    description: 'Search String to lookup ',
  })
  @ApiBody({
    type: PaginationParams,
    description: 'Pagination parameters ',
  })
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/search')
  structureSearchString(
    @Query('q') structureSearchString: string,
    @Body() neo4jQuery: PaginationParams,
    @Headers() headers,
  ) {
    return this.facilityStructuresService.structureSearchString(structureSearchString, neo4jQuery, headers);
  }

  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type: Object,
    description: 'create  facility structure',
  })
  @CustomRoles(SubRoles.CreateArchitecture)
  @UseGuards(KeycloakRolesAndGuard)
  @Post(':parent_key')
  create(
    @Param('parent_key') key: string,
    @Body() createFacilityStructureDto: object,
    @Headers() header,
    @UploadedFiles() files?: Array<Express.Multer.File>,
  ) {
    const { language, realm, authorization } = header;
    console.log('--------------------------');
    console.log(key);

    console.log('log', createFacilityStructureDto);

    if (createFacilityStructureDto['parent'] == undefined) {
      return this.facilityStructuresService.create(
        key,
        createFacilityStructureDto,
        realm,
        language,
        authorization,
        files,
      );
    }

    const pr = JSON.parse(createFacilityStructureDto['parent']);
    return this.facilityStructuresService.create(key, pr, realm, language, authorization, files);
  }
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type: Object,
    description: 'create space and connect Site By WsId',
  })
  @CustomRoles(SubRoles.CreateArchitecture)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('connectSiteByWsId/:parent_key/:site_key')
  connectSiteByWsId(
    @Param('parent_key') key: string,
    @Param('site_key') siteKey: string,
    @Body() createFacilityStructureDto: object,
    @Headers() header,
    @UploadedFiles() files?: Array<Express.Multer.File>,
  ) {
    const { language, realm, authorization } = header;
    if (createFacilityStructureDto['parent'] == undefined) {
      return this.facilityStructuresService.createv2(
        key,
        createFacilityStructureDto,
        realm,
        language,
        authorization,
        files,
        siteKey,
      );
    }

    const pr = JSON.parse(createFacilityStructureDto['parent']);
    return this.facilityStructuresService.createv2(key, pr, realm, language, authorization, files);
  }

  @ApiBody({
    type: Object,
    description: 'Update  facility structure',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  @Patch(':key')
  update(
    @Param('key') key: string,
    @Body() updateFacilityStructureDto: object,
    @Headers() header,
    @Query() query: LabelDto,
    @UploadedFiles() files?: Array<Express.Multer.File>,
  ) {
    const { language, realm, authorization } = header;
    const { label } = query;

    if (updateFacilityStructureDto['parent'] == undefined) {
      return this.facilityStructuresService.update(
        key,
        updateFacilityStructureDto,
        realm,
        label,
        language,
        authorization,
        files,
      );
    }
    const pr = JSON.parse(updateFacilityStructureDto['parent']);
    return this.facilityStructuresService.update(key, pr, realm, label, language, authorization, files);
  }

  @ApiBody({
    type: LabelsDto,
    description: 'Update  facility structure',
  })
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/findOne/thin')
  findOneNodeByIdThin(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    const { language, realm } = header;
    const { identifier: id, label } = identifierLabelDto;
    return this.facilityStructuresService.findOneNodeByIdThin(id, label, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/labels/:key')
  findOneNode(@Param('key') key: string, @Body() labelsDto, @Headers() header) {
    const { language, realm } = header;
    return this.facilityStructuresService.findOneNode(key, labelsDto, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/structuretypes/properties/all/:typename')
  @NoCache()
  findChildrenByFacilityTypeNode(@Param('typename') typename: string, @Headers() header) {
    const { language, realm } = header;
    return this.facilityStructuresService.findChildrenByFacilityTypeNode(typename, realm, language);
  }

  @Roles({ roles: [SubRoles.DeleteArchitecture] })
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.facilityStructuresService.remove(id, realm, label, language);
  }

  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  @Post('/relation/:id/:target_parent_id')
  changeNodeBranch(
    @Param('id') id: string,
    @Param('target_parent_id') target_parent_id: string,
    @Query() query: IdentifierLabelDtoV2,
    @Headers() header,
  ) {
    const { language, realm } = header;
    const { label, label_target } = query;
    return this.facilityStructuresService.changeNodeBranch(id, target_parent_id, label, label_target, realm, language);
  }

  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  @Patch('/addPlanToFloor/:key')
  @NoCache()
  addPlanToFloor(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.facilityStructuresService.addPlanToFloor(key, realm, language);
  }

  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('/excel/import/addBuildingwithCobie')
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
  addBuildingWithCobie(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterface) {
    return this.facilityStructuresService.addBuildingWithCobie(file, header);
  }

  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('/excel/import/addFloorswithCobie')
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
  addFloorsToBuilding(
    @UploadedFile() file: Express.Multer.File,
    @Headers() header: MainHeaderInterface,
    @Body('buildingKey') buildingKey: string,
  ) {
    return this.facilityStructuresService.addFloorsToBuilding(file, header, buildingKey);
  }

  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('/excel/import/addSpaceswithCobie')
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
  addSpacesToBuilding(
    @UploadedFile() file: Express.Multer.File,
    @Headers() header: MainHeaderInterface,
    @Body('buildingKey') buildingKey: string,
  ) {
    return this.facilityStructuresService.addSpacesToBuilding(file, header, buildingKey);
  }

  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('/excel/import/addZoneswithCobie')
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
  addZonesToBuilding(
    @UploadedFile() file: Express.Multer.File,
    @Headers() header: MainHeaderInterface,
    @Body('buildingKey') buildingKey: string,
  ) {
    return this.facilityStructuresService.addZonesToBuilding(file, header, buildingKey);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/excel/export/getJointSpaces')
  @NoCache()
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="jointSpaces.xlsx"')
  getJointSpacesAnExcelFile(@Res() res, @Body() body: ExportExcelDto, @Headers() header: UserInformationInterface) {
    return this.facilityStructuresService.getJointSpacesAnExcelFile(res, body, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/excel/export/getZones')
  @NoCache()
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="zones.xlsx"')
  getZonesAnExcelFile(@Res() res, @Body() body: ExportExcelDto, @Headers() header: UserInformationInterface) {
    return this.facilityStructuresService.getZonesAnExcelFile(res, body, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/excel/export/getSpaces')
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="spaces.xlsx"')
  getSpacesAnExcelFile(@Res() res, @Body() body: ExportExcelDto, @Headers() header: UserInformationInterface) {
    return this.facilityStructuresService.getSpacesAnExcelFile(res, body, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/space/getProps/:locationCode/:buildingKey')
  @NoCache()
  getPropsOfSpace(
    @Param('locationCode') locationCode: string,
    @Param('buildingKey') buildingKey: string,
    @Headers() header: MainHeaderInterfaceWithToken,
  ) {
    return this.facilityStructuresService.getPropsOfSpace(locationCode, buildingKey, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/getAll')
  @NoCache()
  getFacilityStructureWithChildren(@Headers() header: MainHeaderInterface) {
    return this.facilityStructuresService.getFacilityStructureWithChildren(header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/findOneSpaceOrJointSpaceByKey/:key')
  @NoCache()
  findOneSpaceOrJointSpaceByKey(@Param('key') key: string, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.facilityStructuresService.findOneSpaceOrJointSpaceByKey(key, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/multiple/get')
  @ApiBody({
    type: StructureGetDto,
    description: 'Get multiple structure',
  })
  multipleGet(@Body() data: StructureGetDto, @Headers() header) {
    return this.facilityStructuresService.multipleGet(data, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/get/parentsOfStructure')
  @ApiBody({
    type: SpaceParentGetArrayDto,
    description: 'Get parents of space',
  })
  getParentsOfStructure(@Body() data: SpaceParentGetArrayDto, @Headers() header) {
    return this.facilityStructuresService.getParentsOfStructure(data, header);
  }

  @CustomRoles(SubRoles.ReadArchitecture, 'Read Asset Component')
  @UseGuards(KeycloakRolesAndGuard)
  @Get('/findOne/count/:key')
  @NoCache()
  howManyComponentsAreThere(@Param('key') key: string, @Headers() header) {
    return this.facilityStructuresService.howManyComponentsAreThere(key, header);
  }
  @CustomRoles(SubRoles.UpdateArchitecture, SubRoles.UpdateMaterial)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/update')
  //@Unprotected()
  @ApiBody({
    type: UpdateStructureMaterialDto,
    description: 'update Structure Materials, used instead of kafka temporary',
  })
  @NoCache()
  async updateStructureMaterial(@Headers() header, @Body() updateStructureMaterialDto: UpdateStructureMaterialDto) {
    return await this.facilityStructuresService.updateStructureMaterial(updateStructureMaterialDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/main/structure')
  @NoCache()
  getMainStructure(@Headers() header) {
    return this.facilityStructuresService.getMainStructure(header);
  }

  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type: Object,
    description: 'create facility structure example',
  })
  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('/buildingExample/:parent_key')
  buildingExample(@Param('parent_key') key: string, @Body() createFacilityStructureDto: object, @Headers() header) {
    return this.facilityStructuresService.buildingExample(key, createFacilityStructureDto, header);
  }

  @CustomRoles(SubRoles.UpdateArchitecture, SubRoles.UpdateResource)
  @UseGuards(KeycloakRolesAndGuard)
  @Post('/materials/update/for/resource')
  //@Unprotected()
  @ApiBody({
    type: UpdateStructureMaterialDto,
    description: 'update Structure Materials, used instead of kafka temporary',
  })
  @NoCache()
  async updateStructureMaterialForResource(
    @Headers() header,
    @Body() updateStructureMaterialDto: UpdateStructureMaterialDto,
  ) {
    return await this.facilityStructuresService.updateStructureMaterialForResource(updateStructureMaterialDto, header);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture, SubRoles.ReadWarehouse] })
  @Get('/get/StructureOrWarehouse/:id/:label')
  @NoCache()
  async getStructureOrWarehouse(@Param('id') id: string, @Param('label') label: string, @Headers() header) {
    return await this.facilityStructuresService.getStructureOrWarehouse(id, label, header);
  }

  @ApiBody({
    type: UpdateStructureMaterialDto,
    description: 'block space',
  })
  @CustomRoles(SubRoles.CreateArchitecture)
  @Post('block/space')
  // SAP
  async blokSpace(header, spaceCode: String) {
    return await this.facilityStructuresService.blokSpace(header, spaceCode);
  }
  // SAP
  async divideSpace(header, oldSpaceCode: String, structureDataFull: SpaceBlockDivideInput) {
    return await this.facilityStructuresService.divideSpace(header, oldSpaceCode, structureDataFull);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/get/facilityStructureSpace/tree/1/2/3/:spaceId')
  @NoCache()
  async getFacilityStructureTreeOfSpace(@Headers() header, @Param('spaceId') spaceId: string) {
    return await this.facilityStructuresService.getFacilityStructureTreeOfSpace(header, spaceId);
  }

  @ApiBody({
    description: 'create space',
  })
  @CustomRoles(SubRoles.CreateArchitecture)
  @Post('create/facility/structure/from/sap')
  // SAP
  async facilityStructureOtheSourceIntegrationListener(@Body() message: FacilityStructureInput, @Headers() header) {
    return await this.facilityStructuresService.facilityStructureOtheSourceIntegrationListener(message, header);
  }

  @ApiBody({
    description: 'get space by code',
  })
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('get/space/by/code/:code')
  @NoCache()
  async getSpaceByCode(@Param('code') code: string, @Headers() header) {
    return await this.facilityStructuresService.getSpaceByCode(code, header);
  }

  @ApiOperation({
    summary: 'Search spaces using Neo4j fulltext index',
    description:
      'Search for spaces and their parent nodes (Building, Floor, Block) using the fulltext index. Returns the most relevant results by score. Supports exact phrase search with quotes and wildcard search. Note: Fulltext index must be created first using /organization/create-space-index endpoint.',
  })
  @Get('/search-spaces-fulltext')
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  async searchSpacesUsingFulltext(
    @Query('searchString') searchString: string,
    @Query('limit') limit: number = 10,
    @Headers() header,
  ) {
    return await this.facilityStructuresService.searchSpacesUsingFulltext(searchString, limit, header);
  }

  @ApiOperation({
    summary: 'Get a building by its child node id',
    description: 'Get a building by its child node id or building id',
  })
  @Get('/getBuildingByChildId')
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  async getBuildingByChildId(@Query('childId') childId: string, @Headers() header) {
    return await this.facilityStructuresService.getBuildingByChildId(childId, header);
  }

  @ApiOperation({
    summary: 'Get a zone by its child node id',
    description: 'Get a zone by its child node id or zone id',
  })
  @Get('/getZoneBySpaceId')
  @Roles({ roles: [SubRoles.ReadArchitecture] })
  async getZoneBySpaceId(@Query('spaceId') spaceId: string, @Headers() header) {
    return await this.facilityStructuresService.getZoneBySpaceId(spaceId, header);
  }


  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/findOne/by/code')
  findOneNodeByCode(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    const { language, realm } = header;
    const { identifier: code, label } = identifierLabelDto;

    return this.facilityStructuresService.findOneNodeByCode(label, realm, language, code);
  }

  @ApiOperation({
    summary: 'Update facility structure from SAP',
    description: 'Update facility structure from SAP',
  })
  @CustomRoles(SubRoles.CreateArchitecture)
  @Post('/update/facility/structure/from/sap')
  updateFacilityStructureFromSAP(@Headers() header, @Body() payload: IdentifierLabelDto ) {
   
    return this.facilityStructuresService.updateFacilityStructureFromSAP(header, payload);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Post('/getParentsAndChildrenByAnyGivenStructureId/:structureId')
  getParentsAndChildrenByAnyGivenStructureId(@Param('structureId') structureId: string, @Headers() header) {
    return this.facilityStructuresService.getParentsAndChildrenByAnyGivenStructureId(structureId, header);
  }
}

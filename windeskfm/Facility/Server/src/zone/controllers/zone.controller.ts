import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UploadedFile,
  UseInterceptors,
  Headers,
  UploadedFiles,
  Query,
} from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import { ZoneService } from '../services/zone.service';
import { CreateZoneDto } from '../dto/create.zone.dto';
import { UpdateZoneDto } from '../dto/update.zone.dto';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { string } from 'joi';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SubRoles } from 'src/common/const/roles.enum';
@ApiTags('Zone')
@ApiBearerAuth('JWT-auth')
@Controller('zone')
export class ZoneController {
  constructor(private readonly zoneService: ZoneService) {}

  //@Unprotected()

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('getZonesWithBuilding')
  @NoCache()
  getZonesWithBuilding() {
    return this.zoneService.getZonesWithBuilding();
  }
   
  @ApiBody({
    type: CreateZoneDto,
    description: 'create  facility structure',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('')
  async create(@Body() createZoneDto: object, @Headers() header,@UploadedFiles() files: Array<Express.Multer.File>) {
    const { language, realm,authorization } = header;

    if(createZoneDto['parent'] == undefined){
      await isValidObject(createZoneDto,CreateZoneDto);
      return this.zoneService.create(createZoneDto, realm, language,authorization,files);
    }
    
    await isValidFormData(createZoneDto,"parent",CreateZoneDto);
    const pr =   JSON.parse(createZoneDto['parent'])
    return this.zoneService.create(pr, realm, language,authorization,files);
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
    return this.zoneService.structureSearchString(structureSearchString, neo4jQuery, headers);
  }
  @ApiBody({
    type: Object,
    description: 'Update  facility structure',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  @Patch(':key')
  //@Unprotected()
   
  async update(@Param('key') key: string, @Body() updateFacilityStructureDto: object, @Headers() header,@UploadedFiles() files: Array<Express.Multer.File>) {
    const { language, realm,authorization } = header;
    if(updateFacilityStructureDto['parent'] == undefined){
      await isValidObject(updateFacilityStructureDto,UpdateZoneDto);
      return this.zoneService.update(key, updateFacilityStructureDto, realm, language,authorization,files);
    }

    await isValidFormData(updateFacilityStructureDto,"parent",UpdateZoneDto);
    const pr =   JSON.parse(updateFacilityStructureDto['parent'])
    return this.zoneService.update(key, pr, realm, language,authorization,files);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get(':key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.zoneService.getOneZoneNode(key, realm, language);
  }

  @Roles({ roles: [SubRoles.DeleteArchitecture] })
  @Delete(':key')
  remove(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.zoneService.remove(key, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('findOne/:key')
  @NoCache()
  findOne(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.zoneService.findOne(key, realm, language);
  }

  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('addZoneswithCobie/:buildingKey')
   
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
    summary: 'Upload all zones with excel file',
  })
  @ApiConsumes('multipart/form-data')
  async addZonesToBuilding(
    @UploadedFile() file: Express.Multer.File,
    @Param('buildingKey') buildingKey: string,
    @Headers() header,
  ) {
    const { language, realm } = header;
    return this.zoneService.addZonesToBuilding(file, realm, buildingKey, language);
  }

}

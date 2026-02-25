import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Headers,
  Header,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
  UploadedFiles,
} from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NoCache, isValidFormData, isValidObject } from '@signumtte/ifmcommon';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { SystemsService } from '../services/systems.service';
import { SystemsDto } from '../dto/systems.dto';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { AnyFilesInterceptor, FileInterceptor } from '@nestjs/platform-express';
import { ExportExcelDtoForSystem } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { NewSystem } from '../dto/new.system.dto';
import { SystemGetDto } from '../dto/get-multiple-system.dto';
import { SearchParams } from 'src/common/dto/pagination.query';
import { SearchSystemsByIdDto } from '../dto/searchById.systems.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('systems')
@ApiBearerAuth('JWT-auth')
@Controller('systems')
export class SystemsController {
  constructor(private readonly systemsService: SystemsService) {}

   
  @ApiBody({
    type: SystemsDto,
    description: 'create  System ',
  })
  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post()
  create(@Body() systemsDto: SystemsDto, @Headers() header) {
    return this.systemsService.create(systemsDto, header);
  }
  
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('')
   
  @NoCache()
  findOne(@Headers() header) {
    return this.systemsService.findOne(header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] })
  @Patch(':id')
  @UseInterceptors(AnyFilesInterceptor())
   
  async update(
    @Param('id') id: string,
    @Body() systemDto: any,
    @Headers() header,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (systemDto['parent'] == undefined) {
      const pr = await isValidObject<SystemsDto>(systemDto, SystemsDto);
      return this.systemsService.update(id, pr, header);
    }
    const pr = await isValidFormData<SystemsDto>(systemDto, 'parent', SystemsDto);
    return this.systemsService.update(id, pr, header, files);
  }
  
  @Roles({ roles: [SubRoles.DeleteAssetDefinitions] })
  @Delete(':id')
   
  remove(@Param('id') id: string, @Headers() header) {
    return this.systemsService.remove(id, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    return this.systemsService.findOneNode(key, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('/identifier/:id')
  @NoCache()
  findOneNodeById(@Param('id') id: string, @Headers() header) {
    return this.systemsService.findOneNodeById(id, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] }) 
  @Get('types/:key')
  @NoCache()
  async findTypesIncludedBySystem(@Param('key') key: string, @Headers() header, @Query() neo4jQuery: PaginationParams) {
    return await this.systemsService.findTypesIncludedBySystem(key, header, neo4jQuery);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/searchLimitedById')
  @ApiBody({
    type: SearchSystemsByIdDto,
    description: 'search  Types ',
  })
   
  @NoCache()
  findWithLimitedIdSearchString(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query('searchString') searchString: string,
    @Body() searchIdArray: SearchSystemsByIdDto,
  ) {
    return this.systemsService.findWithLimitedIdSearchString(header, searchIdArray, neo4jQuery, searchString);
  }
  
  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/searchLimitedByIdByColumn')
  @ApiBody({
    type: SearchSystemsByIdDto,
    description: 'search  Types ',
  })
   
  @NoCache()
  findWithSearchStringByColumnLimitedById(
    @Headers() header,
    @Query() neo4jQuery: PaginationParams,
    @Query() searchParams: SearchParams,
    @Body() searchIdArray: SearchSystemsByIdDto,
  ) {
    const { searchColumn, searchType, searchString } = searchParams;

    return this.systemsService.findWithSearchStringByColumnLimitedById(
      searchIdArray,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post('importWithExcel')
   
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
  addSystemWithCobie(@UploadedFile() file: Express.Multer.File, @Headers() header: MainHeaderInterfaceWithToken) {
    return this.systemsService.addSystemWithCobie(file, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/excel/getSystems')
   
  @Header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  @Header('Content-Disposition', 'attachment; filename="systems.xlsx"')
  getSystemsExcel(@Res() res, @Body() body: ExportExcelDtoForSystem, @Headers() header: UserInformationInterface) {
    return this.systemsService.getSystemsExcel(res, body, header);
  }

   
   
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post('createNew/system')
  async createNew(
    @Body() body: any,
    @Headers() header: MainHeaderInterfaceWithToken,
    @UploadedFiles() files: Array<Express.Multer.File>,
  ) {
    if (body['parent'] == undefined) {
      const pr = await isValidObject<NewSystem>(body, NewSystem);
      return this.systemsService.createNew(pr, header);
    }
    const pr = await isValidFormData<NewSystem>(body, 'parent', NewSystem);
    return this.systemsService.createNew(pr, header, files);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Post('/multipleGet')
   
  @ApiBody({
    type: SystemGetDto,
    description: 'Get multiple system',
  })
  multipleGet(@Body() data: SystemGetDto, @Headers() header) {
    return this.systemsService.multipleGet(data, header);
  }
}

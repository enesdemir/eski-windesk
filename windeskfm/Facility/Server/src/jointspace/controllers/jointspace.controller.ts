import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, UseInterceptors, UploadedFiles, BadRequestException, Query } from '@nestjs/common';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NoCache,isValidObject,isValidFormData } from '@signumtte/ifmcommon';
import { JointSpaceService } from '../services/jointspace.service';
import { CreateJointSpaceDto } from '../dto/create.jointspace.dto';
import { UpdateJointSpaceDto } from '../dto/update.jointspace.dto';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { string } from 'joi';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { SubRoles } from 'src/common/const/roles.enum';


@ApiTags('JointSpace')
@ApiBearerAuth('JWT-auth')
@Controller('jointSpace')
export class JointSpaceController {
  constructor(private readonly jointSpaceService: JointSpaceService) {}

  //@Unprotected()
   
  @ApiBody({
    type: CreateJointSpaceDto,
    description: 'create  facility structure',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Roles({ roles: [SubRoles.CreateArchitecture] })
  @Post('')
  async create(@Body() createJointSpaceDto: object, @Headers() header,@UploadedFiles() files: Array<Express.Multer.File>) {
    
    const { language, realm,authorization } = header;

    if(createJointSpaceDto['parent'] == undefined){
      await isValidObject(createJointSpaceDto,CreateJointSpaceDto);
      return this.jointSpaceService.create(createJointSpaceDto, realm, language,authorization,files);
    }

    await isValidFormData(createJointSpaceDto,"parent",CreateJointSpaceDto);
    
    const pr =  JSON.parse(createJointSpaceDto['parent'])
    return this.jointSpaceService.create(pr, realm, language,authorization,files);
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
    return this.jointSpaceService.structureSearchString(structureSearchString, neo4jQuery, headers);
  }
  
  @ApiBody({
    type: Object,
    description: 'Update  facility structure',
  })
  @UseInterceptors(AnyFilesInterceptor())
  @Patch(':key')

  @Roles({ roles: [SubRoles.UpdateArchitecture] })
  async update(@Param('key') key: string, @Body() updateFacilityStructureDto: object, @Headers() header,@UploadedFiles() files: Array<Express.Multer.File>) {
    const { language, realm,authorization } = header;

    if(updateFacilityStructureDto['parent'] == undefined){
      await isValidObject(updateFacilityStructureDto,UpdateJointSpaceDto);
      return this.jointSpaceService.update(key, updateFacilityStructureDto, realm, language,authorization,files);
    }

    await isValidFormData(updateFacilityStructureDto,"parent",UpdateJointSpaceDto);

    const pr =   JSON.parse(updateFacilityStructureDto['parent'])
    return this.jointSpaceService.update(key, pr, realm, language,authorization,files);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('/:key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.jointSpaceService.findOneNode(key, realm, language);
  }

  @Roles({ roles: [SubRoles.DeleteArchitecture] })
  @Delete(':key')

  remove(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.jointSpaceService.remove(key, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadArchitecture] })
  @Get('children/:key')

  @NoCache()
  findOne(@Param('key') key: string, @Headers() header) {
    const { language, realm } = header;
    return this.jointSpaceService.findOne(key, realm, language);
  }
}

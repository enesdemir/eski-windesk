import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFile,
  Headers,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { NoCache } from '@signumtte/ifmcommon';
import { ClassificationService } from './classification.service';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { LabelDto } from 'src/common/commonDto/label.dto';
import { IdentifierLabelDto, IdentifierLabelDtoV2 } from 'src/common/commonDto/identifier.label.dto';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('Classification')
@ApiBearerAuth('JWT-auth')
@Controller('classification')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) {}

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] })
  @Post()  
  create(@Body() createClassificationDto: CreateClassificationDto, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.create(createClassificationDto, realm, language);
  }

  @Roles({ roles: [SubRoles.UpdateFacilityDefinitions] }) 
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateClassificationDto: UpdateClassificationDto,
    @Headers() header,
    @Query() query: LabelDto,
  ) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.update(id, label, updateClassificationDto, realm, language);
  }

  @Roles({ roles: [SubRoles.DeleteFacilityDefinitions] }) 
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.remove(id, label, realm, language);
  }

  @Roles({ roles: [SubRoles.UpdateFacilityDefinitions] }) 
  @Post('/relation/:id/:target_parent_id')
  changeNodeBranch(
    @Param('id') id: string,
    @Param('target_parent_id') target_parent_id: string,
    @Headers() header,
    @Query() query: IdentifierLabelDtoV2,
  ) {
    const { language, realm } = header;
    const { label, label_target } = query;
    console.log(label, label_target)
    return this.classificationService.changeNodeBranch(id, target_parent_id, label, label_target, realm, language);
  }

  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] }) 
  @Get(':key')
  @NoCache()
  findOneNode(@Param('key') key: string, @Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.findOneNode(key, label, realm, language);
  }

  @Roles({ roles: [SubRoles.UpdateFacilityDefinitions] })  
  @Patch('setIsActiveFalseOfClassificationAndItsChild/:id')
  async setIsActiveFalseOfClassificationAndItsChild(@Param('id') id: string, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.setIsActiveFalseOfClassificationAndItsChild(id, realm, language);
  }

  @Roles({ roles: [SubRoles.UpdateFacilityDefinitions] })  
  @Patch('setIsActiveTrueOfClassificationAndItsChild/:id')
  async setIsActiveTrueOfClassificationAndItsChild(@Param('id') id: string, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.setIsActiveTrueOfClassificationAndItsChild(id, realm, language);
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('getClassificationByIsActiveStatus/active')
  @NoCache()
  async getClassificationByIsActiveStatus(@Headers() header) {
    const { language, realm } = header;
    return this.classificationService.getClassificationByIsActiveStatus(realm, language);
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('')
  @NoCache()
  async getClassificationsByLanguage(@Headers() header) {
    const { language, realm } = header;
    return this.classificationService.getClassificationsByLanguage(realm, language);
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('getAClassificationByRealmAndLabelNameAndLanguage/info')
  @NoCache()
  async getAClassificationByRealmAndLabelNameAndLanguage(@Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.getAClassificationByRealmAndLabelNameAndLanguage(realm, label, language);
  }

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
  @Post('addAClassificationFromExcel')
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
  async addAClassificationFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.addAClassificationFromExcel(file, realm, language);
  }

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
  @Post('addAClassificationWithCodeFromExcel')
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
  async addAClassificationWithCodeFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.addAClassificationWithCodeFromExcel(file, realm, language);
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('getAClassificationNode/info/:classificationName/:code')
  async getNodeByClassificationLanguageRealmAndCode(
    @Param('classificationName') classificationName: string,
    @Param('code') code: string,
    @Headers() header,
  ) {
    const { language, realm } = header;
    return this.classificationService.getNodeByClassificationLanguageRealmAndCode(
      classificationName,
      language,
      realm,
      code,
    );
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('getAClassificationNodeByCode/info/:code')
  async getNodeByLanguageRealmAndCode(@Param('code') code: string, @Headers() header) {
    const { language, realm } = header;
    return this.classificationService.getNodeByLanguageRealmAndCode(language, realm, code);
  }

   
  @NoCache()
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Post('checkExcelFile')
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
    summary: 'check a excel file',
  })
  @ApiConsumes('multipart/form-data')
  async checkExcelFile(@UploadedFile() file: Express.Multer.File) {
    return this.classificationService.checkExcelFile(file);
  }
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Get('/structuretypes/all/list/get')
   
  //@Unprotected()
  @NoCache()
  findOneFirstLevel(@Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.findOneFirstLevel(label, realm, language);
  }
 
   
  @Roles({ roles: [SubRoles.ReadFacilityDefinitions] })
  @Post('/findone')
  findOneNodeById(@Body() identifierLabelDto: IdentifierLabelDto, @Headers() header) {
    const { language, realm } = header;
    const { identifier: id, label } = identifierLabelDto;
    return this.classificationService.findOneNodeById(id, label, realm, language);
  }

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
  @Post('addAClassificationWithThreeDigitCodeFromExcel')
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
  async addAClassificationWithThreeDigitCodeFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    return this.classificationService.addAClassificationWithThreeDigitCodeFromExcel(file, header);
  }

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
  @Post('addAClassificationWithCodeFromExcelForSAP')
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
  async addAClassificationWithCodeFromExcelForSAP(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    return this.classificationService.addAClassificationWithCodeFromExcelForSAP(file, header);
  }



  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
  @Post('addOrUpdateClassificationWithCodeFromExcel')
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
  async addOrUpdateClassificationWithCodeFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    return this.classificationService.addOrUpdateClassificationWithCodeFromExcel(file, header);
  }

  @Roles({ roles: [SubRoles.CreateFacilityDefinitions] })
  @Post('addOrUpdateHierarchicalClassification')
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
  async addOrUpdateHierarchicalClassification(@UploadedFile() file: Express.Multer.File, @Headers() header) {
    return this.classificationService.addOrUpdateHierarchicalClassification(file, header);
  }

  @Post('/orderUpdate')
  orderUpdate(@Body() checkItemsData: object[], @Headers() header) {
    return this.classificationService.orderUpdate(checkItemsData, header);
  }
}

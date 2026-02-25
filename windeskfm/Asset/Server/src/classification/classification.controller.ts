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
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { SubRoles } from 'src/common/const/roles.enum';
@ApiTags('Classification')
@ApiBearerAuth('JWT-auth')
@Controller('classification')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) {}

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post()

  create(@Body() createClassificationDto: CreateClassificationDto, @Headers() header) {
    return this.classificationService.create(createClassificationDto, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] })
  @Patch('')
  update(
    @Query() idLabel: IdentifierLabelDto,
    @Body() updateClassificationDto: UpdateClassificationDto,
    @Headers() header,
  ) {
    return this.classificationService.update(idLabel, updateClassificationDto, header);
  }

  @Roles({ roles: [SubRoles.DeleteAssetDefinitions] })
  @Delete('')
  remove(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.remove(idLabel, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] })
  @Post('/relation')
  changeNodeBranch(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    const { identifier, label, identifier_target, label_target } = idLabel;
    return this.classificationService.changeNodeBranch(identifier, label, identifier_target, label_target, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/keylabel')
  @NoCache()
  findOneNode(@Query() keyLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.findOneNode(keyLabel, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] })
  @Patch('setIsActiveFalseOfClassificationAndItsChild')
  async setIsActiveFalseOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveFalseOfClassificationAndItsChild(idLabel, header);
  }

  @Roles({ roles: [SubRoles.UpdateAssetDefinitions] })
  @Patch('setIsActiveTrueOfClassificationAndItsChild')
  async setIsActiveTrueOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveTrueOfClassificationAndItsChild(idLabel, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @NoCache()
  @Get('getRootByLabel/:label')
  async getClassificationsRootByLabel(@Param('label') label: string, @Headers() header) {
    console.log('here');

    return this.classificationService.getClassificationsRootByLabel(label,header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @NoCache()
  @Get('getClassificationByIsActiveStatus/active')
  async getClassificationByIsActiveStatus(@Headers() header) {
    return this.classificationService.getClassificationByIsActiveStatus(header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @NoCache()
  @Get('')
  async getClassificationsByLanguage(@Headers() header) {
    return this.classificationService.getClassificationsByLanguage(header);
  }



  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @NoCache()
  @Get('getAClassificationByRealmAndLabelNameAndLanguage/info/:labelName')
  async getAClassificationByRealmAndLabelNameAndLanguage(@Param('labelName') labelName: string, @Headers() header) {
    return this.classificationService.getAClassificationByRealmAndLabelNameAndLanguage(labelName, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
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
    return this.classificationService.addAClassificationFromExcel(file, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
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
    return this.classificationService.addAClassificationWithCodeFromExcel(file, header);
  }

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @NoCache()
  @Get('getAClassificationNode/info/:classificationName/:code')
  async getNodeByClassificationLanguageRealmAndCode(
    @Param('classificationName') classificationName: string,
    @Param('code') code: string,
    @Headers() header,
  ) {
    return this.classificationService.getNodeByClassificationLanguageRealmAndCode(classificationName, header, code);
  }


  @NoCache()
  @Get('getAClassificationNodeByCode/info/:code')
  async getNodeByLanguageRealmAndCode(@Param('code') code: string, @Headers() header) {
    return this.classificationService.getNodeByLanguageRealmAndCode(header, code);
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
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

  @Roles({ roles: [SubRoles.ReadAssetDefinitions] })
  @Get('/structuretypes/all/list/get/by/:label')

  @NoCache()
  findOneFirstLevel(@Param('label') label: string, @Headers() header) {
    return this.classificationService.findOneFirstLevel(label, header);
  }

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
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

  @Roles({ roles: [SubRoles.CreateAssetDefinitions] })
  @Post('addAClassificationWithThreeDigitCodeFromExcel')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        language:{
          type:"string",
          required:["false"]
        }
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single excel file',
  })
  @ApiConsumes('multipart/form-data')
  async addAClassificationWithThreeDigitCodeFromExcel(@UploadedFile() file: Express.Multer.File,@Body("language") language, @Headers() header) {
    console.log(language,"LANGUAGE")
    return this.classificationService.addAClassificationWithThreeDigitCodeFromExcel(file,language, header);
  }


  // @Roles({ roles: [SubRoles.CreateFacilityDefinitions] }) 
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

  // @Roles({ roles: [SubRoles.CreateFacilityDefinitions] })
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

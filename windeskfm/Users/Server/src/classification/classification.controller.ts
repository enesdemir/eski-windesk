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
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';

import { NoCache } from '@signumtte/ifmcommon';
import { ClassificationService } from './classification.service';
import { CreateClassificationDto } from './dto/create-classification.dto';
import { UpdateClassificationDto } from './dto/update-classification.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LabelCodeDto } from 'src/common/commonDto/label.code.dto';
import { OtherSystemVirtualNodeDto } from './dto/otherSystem.virtualNode.dto';
import { CustomRoleInterceptor, RoleChecking } from 'src/common/decorators/api-roles.decorator';
import { LabelDto } from 'src/common/commonDto/label.dto';

@ApiTags('Classification')
@ApiBearerAuth('JWT-auth')
//@UseInterceptors(CustomRoleInterceptor)
@Controller('classification')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) { }

  @Post()
  // @RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
  create(@Body() createClassificationDto: CreateClassificationDto, @Headers() header) {
    return this.classificationService.create(createClassificationDto, header);
  }

  @Post('/orderUpdate')
  orderUpdate(@Body() checkItemsData: object[], @Headers() header) {
    return this.classificationService.orderUpdate(checkItemsData, header);
  }

  @Patch('')
  //@RoleChecking({key:UserRoles.CLASSIFICATION_UPDATE})
  update(
    @Query() idLabel: IdentifierLabelDto,
    @Body() updateClassificationDto: UpdateClassificationDto,
    @Headers() header,
  ) {
    return this.classificationService.update(idLabel, updateClassificationDto, header);
  }


  //@RoleChecking({key:UserRoles.CLASSIFICATION_DELETE})
  @Delete(':id')
  remove(@Param('id') id: string, @Headers() header, @Query() query: LabelDto) {
    const { language, realm } = header;
    const { label } = query;
    return this.classificationService.remove(id, label, realm, language);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_UPDATE})
  @Post('/relation')
  changeNodeBranch(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    const { identifier, label, identifier_target, label_target } = idLabel;
    return this.classificationService.changeNodeBranch(identifier, label, identifier_target, label_target, header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @Get('/keylabel')
  @NoCache()
  findOneNode(@Query() keyLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.findOneNode(keyLabel, header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_UPDATE})
  @Patch('setIsActiveFalseOfClassificationAndItsChild')
  async setIsActiveFalseOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveFalseOfClassificationAndItsChild(idLabel, header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_UPDATE})
  @Patch('setIsActiveTrueOfClassificationAndItsChild')
  async setIsActiveTrueOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveTrueOfClassificationAndItsChild(idLabel, header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Get('getRootByLabel/:label')
  async getClassificationsRootByLabel(@Param('label') label: string, @Headers() header) {
    return this.classificationService.getClassificationsRootByLabel(label,header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Get('getClassificationByIsActiveStatus/active')
  async getClassificationByIsActiveStatus(@Headers() header) {
    return this.classificationService.getClassificationByIsActiveStatus(header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Get('')
  async getClassificationsByLanguage(@Headers() header) {
    return this.classificationService.getClassificationsByLanguage(header);
  }



  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Post('getAClassificationByRealmAndLabelNameAndLanguage/info')
  async getAClassificationByRealmAndLabelNameAndLanguage(@Body() LabelCodeDto: LabelCodeDto, @Headers() header) {
    return this.classificationService.getAClassificationByRealmAndLabelNameAndLanguage(LabelCodeDto, header);
  }

  // mobil
  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Post('getRequestTypeWithTaskCount')
  async getRequestTypeWithTaskCount(@AuthenticatedUser() user, @Headers() header) {
    header['user']={id:user.sub}
    return this.classificationService.getRequestTypeWithTaskCount( header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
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

  //@RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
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

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Get('getAClassificationNode/info/:classificationName/:code')
  async getNodeByClassificationLanguageRealmAndCode(
    @Param('classificationName') classificationName: string,
    @Param('code') code: string,
    @Headers() header,
  ) {
    return this.classificationService.getNodeByClassificationLanguageRealmAndCode(classificationName, header, code);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  @Get('getAClassificationNodeByCode/info/:code')
  async getNodeByLanguageRealmAndCode(@Param('code') code: string, @Headers() header) {
    return this.classificationService.getNodeByLanguageRealmAndCode(header, code);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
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


  @Get('/structuretypes/all/list/get/by/:label')
  //@RoleChecking({key:UserRoles.CLASSIFICATION_VIEW})
  @NoCache()
  findOneFirstLevel(@Param('label') label: string, @Headers() header) {
    return this.classificationService.findOneFirstLevel(label, header);
  }

  //@RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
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

  //@RoleChecking({key:UserRoles.CLASSIFICATION_CREATE})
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



  @ApiBody({
    type:Object
  })
  //@RoleChecking({key:UserRoles.CLASSIFICATION_UPDATE})
  @Post('/add/other/system/virtual/node')
  addOtherSystemVirtualNodeToClassification(@Body() addVirtualNodeClassificationDto: OtherSystemVirtualNodeDto, @Headers() header) {
    return this.classificationService.addOtherSystemVirtualNodeToClassification(addVirtualNodeClassificationDto, header);
  }

  //@Get('/employeeCategory/')
  @Get('/employeeCategory/:code')
  @RoleChecking({key:UserRoles.USER_VIEW})
  @NoCache()
  getEmployeeCategory(@Param('code') code: string, @Headers() header) {
    return this.classificationService.getEmployeeCategory(code, header);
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

}

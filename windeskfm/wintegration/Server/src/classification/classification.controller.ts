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
@ApiTags('Classification')
@ApiBearerAuth('JWT-auth')
@Controller('classification')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) {}

  @Post()

  create(@Body() createClassificationDto: CreateClassificationDto, @Headers() header) {
    return this.classificationService.create(createClassificationDto, header);
  }


  @Patch('')
  update(
    @Query() idLabel: IdentifierLabelDto,
    @Body() updateClassificationDto: UpdateClassificationDto,
    @Headers() header,
  ) {
    return this.classificationService.update(idLabel, updateClassificationDto, header);
  }


  @Delete('')
  remove(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.remove(idLabel, header);
  }

  @Post('/relation')
  changeNodeBranch(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    const { identifier, label, identifier_target, label_target } = idLabel;
    return this.classificationService.changeNodeBranch(identifier, label, identifier_target, label_target, header);
  }


  @Get('/keylabel')
  @NoCache()
  findOneNode(@Query() keyLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.findOneNode(keyLabel, header);
  }


  @Patch('setIsActiveFalseOfClassificationAndItsChild')
  async setIsActiveFalseOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveFalseOfClassificationAndItsChild(idLabel, header);
  }


  @Patch('setIsActiveTrueOfClassificationAndItsChild')
  async setIsActiveTrueOfClassificationAndItsChild(@Body() idLabel: IdentifierLabelDto, @Headers() header) {
    return this.classificationService.setIsActiveTrueOfClassificationAndItsChild(idLabel, header);
  }

  @NoCache()
  @Get('getClassificationByIsActiveStatus/active')
  async getClassificationByIsActiveStatus(@Headers() header) {
    return this.classificationService.getClassificationByIsActiveStatus(header);
  }


  @NoCache()
  @Get('')
  async getClassificationsByLanguage(@Headers() header) {
    return this.classificationService.getClassificationsByLanguage(header);
  }


  @NoCache()
  @Get('getAClassificationByRealmAndLabelNameAndLanguage/info/:labelName')
  async getAClassificationByRealmAndLabelNameAndLanguage(@Param('labelName') labelName: string, @Headers() header) {
    return this.classificationService.getAClassificationByRealmAndLabelNameAndLanguage(labelName, header);
  }

  // @Roles({ roles: [UserRoles.CLASSIFICATION_CREATE] })
  // @Post('addAClassificationFromExcel')
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiOperation({
  //   summary: 'Upload a single excel file',
  // })
  // @ApiConsumes('multipart/form-data')
  // async addAClassificationFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
  //   return this.classificationService.addAClassificationFromExcel(file, header);
  // }

  // @Roles({ roles: [UserRoles.CLASSIFICATION_CREATE] })
  // @Post('addAClassificationWithCodeFromExcel')
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiOperation({
  //   summary: 'Upload a single excel file',
  // })
  // @ApiConsumes('multipart/form-data')
  // async addAClassificationWithCodeFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
  //   return this.classificationService.addAClassificationWithCodeFromExcel(file, header);
  // }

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

  // @Roles({ roles: [UserRoles.CLASSIFICATION_CREATE] })
  // @Post('checkExcelFile')
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiOperation({
  //   summary: 'check a excel file',
  // })
  // @ApiConsumes('multipart/form-data')
  // async checkExcelFile(@UploadedFile() file: Express.Multer.File) {
  //   return this.classificationService.checkExcelFile(file);
  // }

  @Get('/structuretypes/all/list/get/by/:label')
 
  @NoCache()
  findOneFirstLevel(@Param('label') label: string, @Headers() header) {
    return this.classificationService.findOneFirstLevel(label, header);
  }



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



  // @Roles({ roles: [UserRoles.CLASSIFICATION_CREATE] })
  // @Post('addAClassificationWithThreeDigitCodeFromExcel')
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiOperation({
  //   summary: 'Upload a single excel file',
  // })
  // @ApiConsumes('multipart/form-data')
  // async addAClassificationWithThreeDigitCodeFromExcel(@UploadedFile() file: Express.Multer.File, @Headers() header) {
  //   return this.classificationService.addAClassificationWithThreeDigitCodeFromExcel(file, header);
  // }
}

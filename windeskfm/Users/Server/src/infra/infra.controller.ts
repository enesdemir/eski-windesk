import { Body, Controller, Get, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';

import { InfraService } from './infra.service';

import { NoCache } from '@signumtte/ifmcommon';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@ApiTags('Infra')
@ApiBearerAuth('JWT-auth')
@Controller('infra')
export class InfraController {
  constructor(private readonly infraService: InfraService) {}

  @ApiOperation({
    summary: 'Gets all facilities ',
    description:
      'If you want to get all facilities in your organization use this route. It takes no path or query params',
  })
  @ApiOperation({
    summary: 'Gets facility with realm ',
    description:
      'If you want to get specific facility in your organization use this route. It takes  query params which is  realm',
  })
  @Get('')
  @NoCache()
  createConstraints() {
    return this.infraService.createConstraints();
  }

  @ApiOperation({
    summary: 'create facility infra nodes ',
    description: 'create facility infra nodes ',
  })
  @Post('')
  createInfraNodes() {
    return this.infraService.create();
  }

  @Post('createRealmWithExcelFile')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        language: {
          type: 'string',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a single excel file with a language example you can insert "EN" for English',
  })
  @ApiConsumes('multipart/form-data')
  importClassificationFromExcel(@UploadedFile() file: Express.Multer.File, @Body('language') language?: string) {
    return this.infraService.importClassificationFromExcel(file, language);
  }


  /////////////////  TEMPRORY /////////////////////////
  
  // @ApiOperation({
  //   summary: 'gecici',
  //   description:
  //     'infra işlemleri',
  // })
  // @Roles({ roles: [SubRoles.CreateWorkorder] })
  // @Get('temp')
  // @NoCache()
  // createConstraints1() {
  //   return this.infraService.createConstraints1();
  // }

  // @ApiOperation({
  //   summary: 'create facility infra nodes temprory ',
  //   description: 'create facility infra nodes temprory ',
  // })
  // @Roles({ roles: [SubRoles.CreateWorkorder] })
  // @Post('temp')
  // createInfraNodes1() {
  //   return this.infraService.create1();
  // }
}

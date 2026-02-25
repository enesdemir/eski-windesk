import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Logger,
  BadRequestException,
  Headers,
  Get,
  Param, 
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { SlaService } from './sla.service';
import * as fs from 'fs';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { SubRoles } from 'src/common/const/roles.enum';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';

@ApiTags('sla')
@ApiBearerAuth('JWT-auth')
@Controller('sla')
export class SlaController {
  private readonly logger = new Logger(SlaController.name);
  constructor(private readonly slaService: SlaService) {}

  @ApiBody({
      description: 'upload penalty parameters' 
    })
  @Roles({ roles: [SubRoles.CreateSLA] })
  @Post('uploadPenaltyParameters')
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: (req, file, cb) => {
        if (
          file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
          file.mimetype === 'application/vnd.ms-excel'
        ) {
          cb(null, true);
        } else {
          cb(new BadRequestException('Sadece Excel (.xlsx, .xls) dosyalarına izin verilmektedir'), false);
        }
      },
    }),
  )
  async uploadExcel(@Headers() header, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Dosya yüklenmedi veya dosya tipi desteklenmiyor.');
    }

    try {
      const importResult = await this.slaService.importSlaPenaltyParametersWithExcel(header,file);
      if (importResult.oldFilePath) {
        fs.unlink(importResult.oldFilePath, (err) => {
          if (err) {
            if (err.code !== 'ENOENT') {
              this.logger.error(`Failed to delete old file ${importResult.oldFilePath}:`, err.stack);
            }
          } else {
            this.logger.log(`Successfully deleted old file: ${importResult.oldFilePath}`);
          }
        });
      }

      return {
        message: importResult.message,
        node: importResult.node,
        operation: importResult.operation,
      };

    } catch (error) {
      this.logger.error('Error during Excel import or Neo4j operation:', error.stack);
      throw error;
    }
  }



    @Roles({ roles: [SubRoles.ReadWorkorder] })
      @Get('get/SLAsCalculationParameters/:lang')
      async getSLAsCalculationParameters(@AuthenticatedUser() user ,@Headers() header, @Param('lang') lang: string) {
        header['user']={id:user.sub}
        return await this.slaService.getSLAsCalculationParameters(header, lang);
      }

}
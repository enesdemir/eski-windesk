import { Controller, Headers, UseInterceptors, Post, Body, UploadedFiles, BadRequestException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { FilesInterceptor } from '@nestjs/platform-express';

import { memoryStorage } from 'multer';
import { BudgetTreeService } from '../services/budgetTree.service';

@ApiTags('Document')
@ApiBearerAuth('JWT-auth')
@Controller('budgetTree')
export class BudgetTreeController {
  constructor(private readonly budgetTreeService: BudgetTreeService) {}

  @Post('createBudgetTreeViaExcel')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage: memoryStorage(),
    }),
  )
  createBudgetTreeViaExcel(
    @AuthenticatedUser() user,
    @Body() body: { typeNo: string },
    @UploadedFiles() files: Express.Multer.File[],
    @Headers() headers,
  ) {
    headers['user'] = { id: user.sub };
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (err) {
        throw new BadRequestException('Invalid JSON in body');
      }
    }

    if (!files) {
      throw new BadRequestException('No files uploaded');
    }

    if (!body.typeNo) {
      throw new BadRequestException('No typeNo in body');
    }

    return this.budgetTreeService.createBudgetTreeViaExcel(files, body);
  }
}

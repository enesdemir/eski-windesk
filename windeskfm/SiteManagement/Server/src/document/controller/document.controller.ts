import {
  Controller,
  Delete,
  Param,
  Headers,
  Put,
  UseInterceptors,
  UploadedFile,
  Req,
  Post,
  Body,
  Get,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, Roles, Unprotected } from 'nest-keycloak-connect';
import { BufferedFile } from 'src/common/interface/file.model';
import { AnyFilesInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { SubRoles } from 'src/common/const/roles.enum';
import { NoCache } from '@signumtte/ifmcommon/dist';
import { DocumentService } from '../services/document.service';
import { memoryStorage } from 'multer';

@ApiTags('Document')
@ApiBearerAuth('JWT-auth')
@Controller('document')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('createDocumentWithUpload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('files', 20, {
      storage: memoryStorage(),
    }),
  )
  createDocumentWithUpload(
    @AuthenticatedUser() user,
    @Body() body: any,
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

    // if (!body || !body.name || !body.description || !body.type || (!body.siteUid && !body.subscriptionUid)) {
    //   throw new BadRequestException(
    //     'Missing required fields in body  ---> name, description, type, siteUid or subscriptionUid',
    //   );
    // }
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }
    return this.documentService.createDocumentWithUpload(body, files, headers);
  }
}

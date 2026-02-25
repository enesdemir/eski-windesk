import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Controller, Post, UploadedFiles, UseInterceptors, Headers, Body, Patch } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { FileUploadService } from '../service/fileUpload.service';
import { FileUploadDto, FilesDeleteDto } from 'src/common/dto/fileUpload.dto';

@ApiTags('fileUpload')
@ApiBearerAuth('JWT-auth')
@Controller('fileUpload')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('addFiles')
  @UseInterceptors(AnyFilesInterceptor())
  @ApiBody({
    type: FileUploadDto
  })

  @ApiConsumes('multipart/form-data')
  addFiles(@AuthenticatedUser() user, @Body("body") body, @UploadedFiles() files: Express.Multer.File[], @Headers() header) {

    body = JSON.parse(body);
    header['user'] = { id: user.sub };
    return this.fileUploadService.addFiles(body, files, header);
  }
  @Patch('/deleteFiles/byIdArray')
  @ApiBody({
    type: FilesDeleteDto,
  })
  //  
  remove(@Body() body: FilesDeleteDto, @Headers() header) {
    return this.fileUploadService.remove(body, header);
  }
}

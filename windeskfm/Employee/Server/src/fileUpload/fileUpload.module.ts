import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { FileUploadService } from './service/fileUpload.service';
import { FileUploadRepository } from './repository/fileUpload.repository';
import { FileUploadController } from './controller/fileUpload.controller';

@Module({
  imports: [HttpModule],
  controllers: [FileUploadController],
  providers: [
    FileUploadService,
    {
      provide: RepositoryEnums.FILE_UPLOAD,
      useClass: FileUploadRepository,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
  exports: [FileUploadService],
})
export class FileUploadModule {}

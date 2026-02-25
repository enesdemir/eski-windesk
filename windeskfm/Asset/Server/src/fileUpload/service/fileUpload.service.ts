import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { FileUploadRepository } from '../repository/fileUpload.repository';
import { FilesDeleteDto } from '../dto/fileUpload.dto';

@Injectable()
export class FileUploadService {
  constructor(
    @Inject(RepositoryEnums.FILE_UPLOAD)
    private readonly fileUploadRepository: FileUploadRepository,
  ) {}

  async addFiles(body, files: Express.Multer.File[], header, mains?) {
    return await this.fileUploadRepository.addFiles(body, files, header, mains);
  }

  remove(body: FilesDeleteDto, header) {
    return this.fileUploadRepository.delete(body, header);
  }
}

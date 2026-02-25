import { FilesDeleteDto } from '../dto/fileUpload.dto';

export interface FileUploadInterface {
  addFiles(body, files: Express.Multer.File[], header, mains?);
  delete(body: FilesDeleteDto, header);
}

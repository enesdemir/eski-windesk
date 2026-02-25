import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { MinioClientService } from 'src/minio-client/minio-client.service';
import { BufferedFile } from 'src/minio-client/file.model';

@Injectable()
export class FileUploadService {
  constructor(private minioClientService: MinioClientService) {}

  async uploadSingle(realmName: string,image: BufferedFile,folderName?: string) {
    try {
      let uploaded_image = await this.minioClientService.upload(realmName ,image,folderName);
      if(!uploaded_image.url){
        throw new HttpException("Error, Check the file type is jpeg or png or excel",HttpStatus.BAD_REQUEST)
      }
      const utf8_file_name = Buffer.from(image.originalname, 'binary').toString('utf-8');
      return {
        name: utf8_file_name.split(".")[0],
        image_url: uploaded_image.url,
        message: 'Successfully uploaded to MinIO S3',
      };
    } catch (error) {
      throw new HttpException({message:error.message,statusCode:HttpStatus.BAD_REQUEST},HttpStatus.BAD_REQUEST)
    }
  }

  async uploadMany(realmName: string,files: any,folderName?: string) {
    try {
      let uploadedFiles = []
      for(let file of files){
        let uploaded_file = await this.minioClientService.upload(realmName,file,folderName);
        const utf8_file_name = Buffer.from(file.originalname, 'binary').toString('utf-8');
        uploadedFiles.push({...uploaded_file,name:utf8_file_name.split(".")[0]})
      }
      
  
      return {
        uploadedFiles,
        message: 'Successfully uploaded multiple image on MinioS3',
      };
    } catch (error) {
      return error;
    }

  
  }

  async deleteOne(fileName: string,realmName: string){
    try {
      const res= await this.minioClientService.delete(fileName,realmName);
      return res;
    } catch (error) {
      return error;
    }

  }

  async getAllFiles(bucketName: string,prefix?:string){
    try {
      let res;
      if (prefix != null) { res= await this.minioClientService.getAllObjectsWithPrefix(bucketName,prefix);return res}
      else {
        res= await this.minioClientService.getAllObjects(bucketName);
      }
      
      return res;
    } catch (error) {
      return error;
    }

  }

  async getAFileByFileName(fileName:string,realmName:string){
    try {
      const res= await this.minioClientService.getAObject(fileName,realmName);
      return res;
    } catch (error) {
      return error;
    }

  }

  async createBucket(bucketName:string){
    try {
      const res=await this.minioClientService.createBucket(bucketName);
      return res;
    } catch (error) {
      return error;
    }

  }
}

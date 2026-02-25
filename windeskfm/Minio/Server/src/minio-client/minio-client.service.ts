import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { MinioService } from 'nestjs-minio-client';
import { BufferedFile } from './file.model';
import * as crypto from 'crypto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MinioClientService {
  private readonly logger: Logger;
  private readonly baseBucket = process.env.MINIO_BUCKET;

  public get client() {
    return this.minio.client;
  }

  constructor(private readonly minio: MinioService, private readonly configService: ConfigService) {
    this.logger = new Logger('MinioStorageService');
  }

  public async upload(baseBucket: string, file: BufferedFile, folderName?: string) {
    try {

       //check the file type is jpeg or png or pdf or excel file
      if (
        !(
          file.mimetype.includes('webp') ||
          file.mimetype.includes('jpeg') ||
          file.mimetype.includes('json') ||
          file.mimetype.includes('jpg') ||
          file.mimetype.includes('png') ||
          file.mimetype.includes('pdf') ||
          file.mimetype.includes('vnd.openxmlformats-officedocument.spreadsheetml.sheet')  ||  //xlsx
          file.mimetype.includes('vnd.ms-excel') || //xls
          file.mimetype.includes('application/vnd.ms-powerpoint') || //ppt
          file.mimetype.includes('application/msword') || //doc
          file.mimetype.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document') ||  //docx
          file.mimetype.includes('application/octet-stream') ||
          // Video formats
          file.mimetype.includes('video/mp4') ||
          file.mimetype.includes('video/quicktime') ||
          file.mimetype.includes('video/x-msvideo') ||
          file.mimetype.includes('video/x-matroska') ||
          file.mimetype.includes('video/webm')
        )
      ) {
        throw new HttpException('Error Check the file type is jpeg, png, excel, or video', HttpStatus.BAD_REQUEST);
      }
      const utf8_file_name = Buffer.from(file.originalname, 'binary').toString('utf-8');
      const temp_filename =  Date.now().toString() + utf8_file_name; // patlayabilir (patlarsa bir şeyler ekleyin veya direk uuid ile değiştirin)
      const hashedFileName =  crypto.createHash('md5').update(temp_filename).digest('hex');
      let ext =  utf8_file_name.substring(utf8_file_name.lastIndexOf('.'), utf8_file_name.length); 
      if(ext === ".xls") ext =".xlsx";
      
      const filename = (hashedFileName) + ext;
      let fileName;
      if (folderName != null) fileName =  `${folderName}/${filename}`;
      else {
        fileName = `${filename}`;
      }
      const fileBuffer =  file.buffer;
      baseBucket= baseBucket.toLowerCase()
      await this.client.putObject(baseBucket, fileName, fileBuffer, function (err, objInfo) {
          if (err) throw new HttpException(err, HttpStatus.BAD_REQUEST);
          else return objInfo
      });


      if(process.env.NODE_ENV === 'production'){
      
        return {
          url:`https://${await this.configService.get('CLIENT_MINIO_URL')}/${baseBucket}/${fileName}`
        }
      
      }else{

        return {
          url:`http://${await this.configService.get('MINIO_ENDPOINT')}/${baseBucket}/${fileName}`
        }
      
      }

    } catch (error) {
      throw new HttpException(error, 500);
    }
   
  }

  public async delete(fileName: string, realmName: string) {
    try {
      await this.client.removeObject(realmName, fileName, function (err) {
        if (err) throw new HttpException(err,500);
        else {
          return `${fileName} successfully deleted`;
        }
     
      });
    } catch (error) {
      throw new HttpException(error,500);
    }

 
  }

  public async getAObject(fileName: string, realmName: string) {
    try {
      let data = [];

      const promise = new Promise((resolve, reject) => {
        this.client
          .getObject(realmName, fileName)
          .then(function (dataStream) {
            dataStream.on('data', async function (value) {
              data.push(value);
            });
            dataStream.on('end', function () {
              resolve(data);
            });
            dataStream.on('error', function (err) {
              reject(err);
            });
          })
          .catch(reject);
      });
      return promise;
    } catch (error) {
      throw new HttpException(error,500);
    }

   
  }

  public async getAllObjects(realmName: string) {

    try {
      let data = [];
      const promise = new Promise((resolve, reject) => {
        let stream = this.client.listObjects(realmName);
        stream.on('data', async function (value) {
          data.push(value);
        });
        stream.on('end', function () {
          resolve(data);
        });
        stream.on('error', function (err) {
          reject(err);
        });
      });
  
      return promise;
    } catch (error) {
      throw new HttpException(error,500);
    }
   
  }

  public async getAllObjectsWithPrefix(realmName: string, prefix: string) {

    try {
      let data = [];
      prefix = (await prefix) + '/';
      const promise = new Promise((resolve, reject) => {
        let stream = this.client.listObjects(realmName, prefix);
        stream.on('data', async function (value) {
          data.push(value);
        });
        stream.on('end', function () {
          resolve(data);
        });
        stream.on('error', function (err) {

          reject(err);
        });
      });
  
      return promise;
    } catch (error) {
      throw new HttpException(error,500);
    }
   
  }

  public async createBucket(realmName: string) {

    try {
      await this.client.makeBucket(realmName, 'us-east-1', function (err) {
        if (err) throw new HttpException(err,500);
        console.log(`named${realmName} bucket created`);
      });
    } catch (error) {
      throw new HttpException(error,500);
    }

  
  }
}

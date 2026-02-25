import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { DocumentModelClass } from '../model/document.model';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpService } from '@nestjs/axios';

const FormData = require('form-data');
import * as fs from 'fs';

interface documentBody {
  name: string;
  description: string;
  type: string;
  siteUid: string;
  subscriptionUid: string;
  uploadedBy?: string;
  docUid?: string;
}

@Injectable()
export class DocumentRepository extends DocumentModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async createDocumentWithUpload(document: documentBody, files: Express.Multer.File[], header) {
    try {
      const { realm, authorization } = header;

      const documentsFormdata = new FormData();
      documentsFormdata.append('documents', files[0].buffer, { filename: files[0].originalname } as any);
      documentsFormdata.append('realmName', (realm ?? 'IFM').toLowerCase());
      documentsFormdata.append('folderName', 'key' + '/documents');

      const res = await this.httpService.axiosRef.post(process.env.MINIO_URL, documentsFormdata, {
        headers: {
          authorization,
          'content-type': 'multipart/form-data;',
        },
      });
      if (!res.data || !res.data.uploadedFiles || res.data.uploadedFiles.length === 0) {
        throw new Error('File upload failed or no files returned');
      }

      const input: any = {
        name: document?.name,
        description: document?.description,
        type: document?.type,
        uploadedBy: document?.uploadedBy,
        url: res.data.uploadedFiles[0].url,
        fileName: res.data.uploadedFiles[0].name,
      };

      if (document.siteUid) {
        input.Site = {
          connect: {
            where: { node: { uid: document.siteUid } },
          },
        };
      }

      if (document.subscriptionUid) {
        input.SiteSubscription = {
          connect: {
            where: { node: { uid: document.subscriptionUid } },
          },
        };
      }
      if (document.docUid) {
        await this.DocumentModel.update({
          where: { uid: document.docUid || '' },
          update: { isDeleted: true },
        });
      }

      return await this.DocumentModel.create({
        input: [input],
      });
    } catch (error) {
      console.error('Error ---> ', error);
      throw new HttpException(
        {
          message: error?.message || 'Unexpected error',
          success: false,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}

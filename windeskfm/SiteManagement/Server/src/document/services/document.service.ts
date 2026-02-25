import { Injectable } from '@nestjs/common';

import { DocumentRepository } from '../repositories/document.repository';
interface documentBody {
  name: string;
  description: string;
  type: string;
  siteUid: string;
  subscriptionUid: string;
}
@Injectable()
export class DocumentService {
  constructor(private readonly documentRepository: DocumentRepository) {}

  async createDocumentWithUpload(document: documentBody, files: Express.Multer.File[], header) {
    return await this.documentRepository.createDocumentWithUpload(document, files, header);
  }
}

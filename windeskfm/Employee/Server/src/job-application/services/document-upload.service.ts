import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileUploadService } from '../../fileUpload/service/fileUpload.service';
import { GraphQLClientService } from './graphql-client.service';

/**
 * Service responsible for handling document uploads for job applications
 */
@Injectable()
export class DocumentUploadService {
  constructor(
    private readonly fileUploadService: FileUploadService,
    private readonly graphqlClientService: GraphQLClientService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Upload a document for an application
   * @param applicationUid - The application UID to attach the document to
   * @param doc - Document object with type, filename, and base64 file content
   */
  async uploadDocument(applicationUid: string, doc: { type: string; filename: string; file: string }): Promise<void> {
    // Convert base64 to buffer
    const buffer = Buffer.from(doc.file, 'base64');

    // Create Express.Multer.File-like object
    const file = {
      fieldname: 'files',
      originalname: doc.filename,
      encoding: '7bit',
      mimetype: this.getMimeType(doc.filename),
      buffer: buffer,
      size: buffer.length,
    } as Express.Multer.File;

    // Upload via file upload service
    const body = {
      uid: applicationUid,
      labels: ['Application'],
      key: applicationUid,
    };

    // Get auth token from GraphQL client service
    const authToken = this.graphqlClientService.getAuthToken();

    const headers = {
      realm: this.configService.get<string>('REALM') || 'employee',
      authorization: authToken,
    };

    await this.fileUploadService.addFiles(body, [file], headers);
  }

  /**
   * Upload multiple documents for an application
   * @param applicationUid - The application UID to attach documents to
   * @param documents - Array of document objects
   * @returns Array of upload results (success/failure for each document)
   */
  async uploadDocuments(
    applicationUid: string,
    documents: { type: string; filename: string; file: string }[],
  ): Promise<{ filename: string; success: boolean; error?: string }[]> {
    const results: { filename: string; success: boolean; error?: string }[] = [];

    for (const doc of documents) {
      try {
        await this.uploadDocument(applicationUid, doc);
        results.push({ filename: doc.filename, success: true });
      } catch (error) {
        console.warn(`Document upload failed for ${doc.filename}:`, error.message);
        results.push({ filename: doc.filename, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Validate that required documents are present
   * @param documents - Array of documents to validate
   * @param requiredTypes - Array of required document types (e.g., ['CV', 'PHOTO'])
   * @returns Object with isValid flag and missing types
   */
  validateRequiredDocuments(
    documents: { type: string }[] | undefined,
    requiredTypes: string[] = ['CV', 'PHOTO'],
  ): { isValid: boolean; missingTypes: string[] } {
    if (!documents || documents.length === 0) {
      return { isValid: false, missingTypes: requiredTypes };
    }

    const missingTypes = requiredTypes.filter((reqType) => !documents.some((doc) => doc.type === reqType));

    return {
      isValid: missingTypes.length === 0,
      missingTypes,
    };
  }

  /**
   * Get MIME type from filename extension
   */
  getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: { [key: string]: string } = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xls: 'application/vnd.ms-excel',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      txt: 'text/plain',
    };
    return mimeTypes[ext || ''] || 'application/octet-stream';
  }
}

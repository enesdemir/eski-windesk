import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { OgmModule } from 'src/ogm/ogm.module';
import { FileUploadModule } from '../fileUpload/fileUpload.module';
import { JobApplicationResolver } from './resolvers/job-application.resolver';
import { JobApplicationService } from './services/job-application.service';
import { JobApplicationController } from './controllers/job-application.controller';
import { GraphQLClientService } from './services/graphql-client.service';
import { JobApplicationMapperService } from './services/job-application-mapper.service';
import { DocumentUploadService } from './services/document-upload.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { JobApplicationRepository } from './repositories/job-application.repository';

@Module({
  imports: [OgmModule, FileUploadModule, HttpModule, ConfigModule],
  controllers: [JobApplicationController],
  providers: [
    JobApplicationResolver,
    JobApplicationService,
    GraphQLClientService,
    JobApplicationMapperService,
    DocumentUploadService,
    { provide: RepositoryEnums.JOB_APPLICATION, useClass: JobApplicationRepository },
  ],
  exports: [JobApplicationService, GraphQLClientService, JobApplicationMapperService, DocumentUploadService],
})
export class JobApplicationModule {}

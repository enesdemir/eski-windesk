import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { DocumentRepository } from './repositories/document.repository';
import { DocumentController } from './controller/document.controller';
import { DocumentService } from './services/document.service';
import { DocumentResolver } from './document.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [DocumentController],
  providers: [DocumentService, DocumentRepository, DocumentResolver],
  exports: [DocumentService],
})
export class DocumentModule {}

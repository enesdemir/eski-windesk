import { Module } from '@nestjs/common';
import { AnnouncementResolver } from './announcement.resolver';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { AnnouncementRepository } from './repositories/announcement.repository';
import { AnnouncementService } from './services/announcement.service';

@Module({
  imports: [HttpModule, OgmModule],
  providers: [AnnouncementResolver, AnnouncementRepository, AnnouncementService],
  exports: [AnnouncementService],
})
export class AnnouncementModule {}

import { Module, forwardRef } from '@nestjs/common';

import { AnnouncementRepository } from './repositories/announcement.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ConfigModule } from '@nestjs/config';
import { AnnouncementModelClass } from './model/announcement.model';
import { AnnouncementService } from './announcement.service';
import { AnnouncementResolver } from './announcement.resolver';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { HttpModule } from '@nestjs/axios';
import { OgmService } from 'src/ogm/ogm.service';
import { AnnouncementController } from './controllers/announcement.controller';

@Module({
  controllers: [AnnouncementController],
  providers: [
    AnnouncementModelClass,
    AnnouncementService,
    AnnouncementResolver,
    OgmService,
    {
      useClass: AnnouncementRepository,
      provide: RepositoryEnums.ANNOUNCEMENT,
    },
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
    
   
  ],
  imports: [ ConfigModule,HttpModule],
})
export class AnnouncementModule {}

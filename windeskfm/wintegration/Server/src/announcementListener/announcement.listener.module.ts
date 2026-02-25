import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { AnnouncementListenerController } from './announcement.listener';
import { YYSModule } from 'src/yys/yys.module';




@Module({
  imports: [HttpModule,YYSModule],
  controllers: [AnnouncementListenerController],
  providers: [
    {
      provide: HttpRequestHandler,
      useClass: HttpRequestHandler,
    },
  ],
})
export class AnnouncemetModule {}

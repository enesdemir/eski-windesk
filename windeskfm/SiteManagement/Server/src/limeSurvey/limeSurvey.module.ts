import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { LimeSurveyService } from './services/limeSurvey.service';
import { LimeSurveyRepository } from './repositories/limeSurvey.repository';
import { LimeSurveyResolver } from './limeSurvey.resolver';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [LimeSurveyService, LimeSurveyRepository, LimeSurveyResolver],
  exports: [LimeSurveyService],
})
export class LimeSurveyModule {}

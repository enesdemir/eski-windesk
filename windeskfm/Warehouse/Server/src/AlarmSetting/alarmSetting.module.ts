/* eslint-disable @typescript-eslint/no-unused-vars */
import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { AlarmSettingResolver } from './alarmSetting.resolver';
import { AlarmSettingService } from './services/alarmSetting.service';
import { AlarmSettingRepository } from './repositories/alarmSetting.repositories';

@Module({
  imports: [HttpModule, OgmModule],
  controllers: [],
  providers: [
    AlarmSettingResolver,
    AlarmSettingRepository,
    AlarmSettingService,
  ],
  exports: [AlarmSettingService],
})
export class AlarmSettingModule {}

/* eslint-disable @typescript-eslint/no-unused-vars */
import { Module } from '@nestjs/common';
import { OgmModule } from 'src/ogm/ogm.module';
import { HttpModule } from '@nestjs/axios';
import { AlarmSettingModule } from 'src/AlarmSetting/alarmSetting.module';
import { WarehouseResolver } from './warehouse.resolver';
import { WarehouseService } from './services/warehouse.service';
import { WarehouseRepository } from './repositories/warehouse.repositories';
import { WarehouseController } from './controller/warehouse.controller';

@Module({
  imports: [HttpModule, OgmModule, AlarmSettingModule],
  controllers: [WarehouseController],
  providers: [WarehouseResolver, WarehouseRepository, WarehouseService],
  exports: [WarehouseService],
})
export class WarehouseModule {}

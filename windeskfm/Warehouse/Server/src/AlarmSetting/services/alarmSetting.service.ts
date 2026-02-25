import { Injectable } from '@nestjs/common';
import { CreateAlarmSettingInput } from 'src/graphql/gql-types';
import { AlarmSettingRepository } from '../repositories/alarmSetting.repositories';
@Injectable()
export class AlarmSettingService {
  constructor(
    private readonly alarmSettingRepository: AlarmSettingRepository,
  ) {}

  async createAlarmSetting(input: CreateAlarmSettingInput, headers) {
    return await this.alarmSettingRepository.createAlarmSetting(input, headers);
  }
  async checkStockThreshold(input: {
    assetReferenceId: string;
    assetName: string;
    warehouseUid: string;
  }) {
    return await this.alarmSettingRepository.checkStockThreshold(input);
  }
}

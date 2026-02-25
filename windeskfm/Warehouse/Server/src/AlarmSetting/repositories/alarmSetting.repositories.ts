import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';

import { ConfigService } from '@nestjs/config';
import { AlarmSettingModelClass } from '../models/alarmSetting.model';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

@Injectable()
export class AlarmSettingRepository extends AlarmSettingModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    private readonly kafkaService: NestKafkaService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async createAlarmSetting(input, headers) {
    try {
      console.log('input', input);
      if (!input.StockThresholdUID) {
        throw new Error('StockThreshold UID is required');
      }
      if (['MIN', 'MAX', 'CRITIC'].includes(input.thresholdType) === false) {
        throw new Error('Invalid threshold type');
      }

      const isExist = await this.AlarmSettingModel.find({
        where: {
          thresholdType: input.thresholdType,
          StockThreshold: {
            uid: input.StockThresholdUID,
          },
        },
      });
      let alarmSettingReturnData;
      if (isExist.length > 0) {
        alarmSettingReturnData = await this.AlarmSettingModel.update({
          where: {
            uid: isExist[0].uid,
          },
          update: {
            emailFlag: input.emailFlag,
            smsFlag: input.smsFlag,
            notificationFlag: input.notificationFlag,
            thresholdType: input.thresholdType,
            emailUserUids: input.emailUserUids,
            smsUserUids: input.smsUserUids,
            notificationUserUids: input.notificationUserUids,
          },
        });
      } else {
        alarmSettingReturnData = await this.AlarmSettingModel.create({
          input: [
            {
              emailFlag: input.emailFlag,
              smsFlag: input.smsFlag,
              notificationFlag: input.notificationFlag,
              thresholdType: input.thresholdType,
              emailUserUids: input.emailUserUids,
              smsUserUids: input.smsUserUids,
              notificationUserUids: input.notificationUserUids,
              StockThreshold: {
                connect: [
                  {
                    where: {
                      node: {
                        uid: input.StockThresholdUID,
                      },
                    },
                  },
                ],
              },
            },
          ],
        });
      }
      return alarmSettingReturnData;
    } catch (e) {
      throw e;
    }
  }
  async notify(input: {
    userReferenceIds: string[];
    title: string;
    body: string;
  }) {
    try {
      const payload = {
        title: input.title,
        body: input.body,
      };
      this.kafkaService.producerSendMessage(
        `notification-warehouse`,
        JSON.stringify({
          payload,
          userReferenceIds: input.userReferenceIds,
        }),
      );
      return {};
    } catch (e) {
      console.log(' ERROR->', e);
      throw e;
    }
  }

  async checkStockThreshold(input: {
    assetReferenceId: string;
    assetName: string;
    warehouseUid: string;
  }) {
    try {
      const stockThreshold = await this.StockThresholdModel.find({
        selectionSet: `{
          
              critic
              min
              max
              alarm
              Warehouse {
                uid
                name
              }
              Assets(where: {
                              referenceId: "${input.assetReferenceId || ''}"
                              isDeleted: false
                              Warehouse_SOME: {
                                uid: "${input.warehouseUid || ''}"
                                isDeleted: false
                              }
                            },
              },) {
              uid
              referenceId
              amount
              expireDate
              }
              AlarmSettings(where: {
                notificationFlag: true,
                isDeleted: false,
                            }) {
                              notificationFlag
                              notificationUserUids
                              thresholdType
                              }
                              
                              }`,
        where: {
          isDeleted: false,
          Warehouse_SOME: {
            uid: input.warehouseUid || '',
            isDeleted: false,
            Assets_SOME: {
              referenceId: input.assetReferenceId || '',
              isDeleted: false,
              Warehouse_SOME: {
                uid: input.warehouseUid || '',
                isDeleted: false,
              },
            },
          },
        },
      }).then((res) => {
        return res[0];
      });
      if (
        !stockThreshold.alarm ||
        stockThreshold.AlarmSettings.length === 0 ||
        stockThreshold.Assets.length === 0 ||
        !stockThreshold.Warehouse[0]
      ) {
        return;
      }
      const totalCount = stockThreshold.Assets.reduce(
        (acc, asset) => acc + Number(asset.amount),
        0,
      );
      stockThreshold.AlarmSettings.map(async (alarm: any) => {
        const notifyInput = {
          title: 'Depo Stok Alarmı',
          body: '',
          userReferenceIds: alarm.notificationUserUids,
        };
        switch (alarm.thresholdType) {
          case 'MIN': {
            if (Number(totalCount) < Number(stockThreshold.min)) {
              notifyInput.body =
                'Depo stok değeri minimumun altına düştü! \nDepo:' +
                stockThreshold.Warehouse[0].name +
                '\n Malzeme:' +
                input.assetName +
                '\n Mevcut Stok:' +
                totalCount +
                '\n Minimum Stok:' +
                stockThreshold.min;
            }
            break;
          }
          case 'MAX': {
            if (Number(totalCount) > Number(stockThreshold.max)) {
              notifyInput.body =
                'Depo stok değeri maksimumu aştı!\n' +
                'Depo: ' +
                stockThreshold.Warehouse[0].name +
                '\n' +
                'Malzeme: ' +
                input.assetName +
                '\n' +
                'Mevcut Stok: ' +
                totalCount +
                '\n' +
                'Maksimum Stok: ' +
                stockThreshold.max;
            }
            break;
          }

          case 'CRITIC': {
            if (Number(totalCount) <= Number(stockThreshold.critic)) {
              notifyInput.body =
                'Depo stok değeri kritik seviyeye düştü!\n' +
                'Depo: ' +
                stockThreshold.Warehouse[0].name +
                '\n' +
                'Malzeme: ' +
                input.assetName +
                '\n' +
                'Mevcut Stok: ' +
                totalCount +
                '\n' +
                'Kritik Seviye: ' +
                stockThreshold.critic;
            }
            break;
          }
          default: {
            break;
          }
        }
        if (notifyInput.body !== '') {
          await this.notify(notifyInput);
        }
      });
    } catch (e) {
      console.log(' ERROR->', e);
      throw e;
    }
  }
}

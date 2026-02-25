import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import {
  AlarmSettingModel,
  StockThresholdModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class AlarmSettingModelClass
  extends BaseModel
  implements OnApplicationBootstrap
{
  protected nodeLabels: string[] | Neo4jLabelEnum[];
  protected readonly typeName = ['AlarmSetting', 'StockThreshold'];
  protected readonly modulePath = 'AlarmSetting';

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

  get AlarmSettingModel() {
    return this.getModel<AlarmSettingModel>('AlarmSetting');
  }
  get StockThresholdModel() {
    return this.getModel<StockThresholdModel>('StockThreshold');
  }
}

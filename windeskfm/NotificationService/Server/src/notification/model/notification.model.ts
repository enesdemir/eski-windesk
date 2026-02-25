import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from '../../common/const/neo4j.label.enum';
import { OgmService } from '../../ogm/ogm.service';
import { DeviceMainModel, DeviceModel, VirtualUserMainModel, VirtualUserModel } from 'src/ogm/types/type-definition.ogm.GENERIC';
import BaseModel from 'src/common/model/BaseModel';

@Injectable()
export class NotificationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.VIRTUAL_USER_MAIN,
    Neo4jLabelEnum.DEVICE_MAIN,
    Neo4jLabelEnum.VIRTUAL_USER,
    Neo4jLabelEnum.DEVICE,
  ];

  protected readonly modulePath = 'notification';

  constructor(protected readonly ogmService: OgmService) {
    super(ogmService);
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

  get VirtualUserMainModel() {
    return this.getModel<VirtualUserMainModel>(Neo4jLabelEnum.VIRTUAL_USER_MAIN);
  }

  get DeviceMainModel() {
    return this.getModel<DeviceMainModel>(Neo4jLabelEnum.DEVICE_MAIN);
  }

  get DeviceModel() {
    return this.getModel<DeviceModel>(Neo4jLabelEnum.DEVICE);
  }

  get UserModel() {
    return this.getModel<VirtualUserModel>(Neo4jLabelEnum.VIRTUAL_USER);
  }
}

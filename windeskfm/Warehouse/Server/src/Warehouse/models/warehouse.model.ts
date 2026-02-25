import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import {
  StockThresholdModel,
  VirtualSpaceModel,
  VirtualUserModel,
  WarehouseModel,
  WarehouseOperationModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class WarehouseModelClass
  extends BaseModel
  implements OnApplicationBootstrap
{
  protected nodeLabels: string[] | Neo4jLabelEnum[];
  protected readonly typeName = [
    'Warehouse',
    'VirtualUser',
    'VirtualSpace',
    'StockThreshold',
    'WarehouseOperation',
  ];
  protected readonly modulePath = 'Warehouse';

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

  get WarehouseModel() {
    return this.getModel<WarehouseModel>('Warehouse');
  }
  get VirtualUserModel() {
    return this.getModel<VirtualUserModel>('VirtualUser');
  }
  get VirtualSpaceModel() {
    return this.getModel<VirtualSpaceModel>('VirtualSpace');
  }
  get StockThresholdModel() {
    return this.getModel<StockThresholdModel>('StockThreshold');
  }
  get WarehouseOperationModel() {
    return this.getModel<WarehouseOperationModel>('WarehouseOperation');
  }
}

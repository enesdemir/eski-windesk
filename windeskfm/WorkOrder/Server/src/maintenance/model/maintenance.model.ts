import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  MaintenanceMainModel,
  MaintenanceMainStatusMainModel,
  MaintenanceMainStatusModel,
  MaintenanceModel,
  WorkSpaceMaintenanceMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class MaintenanceModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    'MaintenanceMainNode', //not a label .. it's the type name
    'Maintenance', //not a label .. it's the type name
    Neo4jLabelEnum.MAINTENANCE_MAIN,
    Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN,
    Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS,
    Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN,
  ];
  protected readonly modulePath = 'maintenance';
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  get WorkSpaceMaintenanceMainModel() {
    return this.getModel<WorkSpaceMaintenanceMainModel>(Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN);
  }

  get MaintenanceMainModel() {
    return this.getModel<MaintenanceMainModel>(Neo4jLabelEnum.MAINTENANCE_MAIN);
  }

  get MaintenanceMainStatusModel() {
    return this.getModel<MaintenanceMainStatusModel>(Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS);
  }

  get MaintenanceMainStatusMainNodeModel() {
    return this.getModel<MaintenanceMainStatusMainModel>(Neo4jLabelEnum.MAINTENANCE_MAIN_STATUS_MAIN);
  }

  get MaintenanceTaskModel() {
    return this.getModel<MaintenanceModel>('Maintenance');
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }
}

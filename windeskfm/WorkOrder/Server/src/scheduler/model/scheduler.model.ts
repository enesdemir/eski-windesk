import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  ScheduleModel,
  SubScheduleModel,
  WorkSpaceMaintenanceMainModel,
  WorkSpaceSupportMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class SchedulerModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN,
    Neo4jLabelEnum.SCHEDULE,
    Neo4jLabelEnum.SUB_SCHEDULE,
    Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN,
  ];
  protected readonly modulePath = 'scheduler';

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
  get SchedulerModel() {
    return this.getModel<ScheduleModel>(Neo4jLabelEnum.SCHEDULE);
  }

  get SubSchedulerModel() {
    return this.getModel<SubScheduleModel>(Neo4jLabelEnum.SUB_SCHEDULE);
  }

  get WorkSpaceMaintenanceMainModel() {
    return this.getModel<WorkSpaceMaintenanceMainModel>(Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN);
  }

  get WorkSpaceSupportMainModel() {
    return this.getModel<WorkSpaceSupportMainModel>(Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN);
  }
}

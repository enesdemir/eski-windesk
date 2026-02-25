import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';

import {
  SupportMainModel,
  SupportMainNodeModel,
  SupportMainStatusMainModel,
  SupportMainStatusModel,
  SupportModel,
  SupportPreviewModel,
  WorkSpaceSupportMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class SupportModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    'SupportMainNode', //not a label .. it's the type name
    'Support', //not a label .. it's the type name
    Neo4jLabelEnum.SUPPORT_MAIN,
    Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN,
    Neo4jLabelEnum.SUPPORT_MAIN_STATUS,
    Neo4jLabelEnum.SUPPORT_MAIN_STATUS_MAIN,
  ];
  protected readonly modulePath = 'support';
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  get WorkSpaceSupportMainModel() {
    return this.getModel<WorkSpaceSupportMainModel>(Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN);
  }

  get SupportMainsModel() {
    return this.getModel<SupportMainNodeModel>('SupportMainNode');
  }

  get SupportMainModel() {
    return this.getModel<SupportMainModel>(Neo4jLabelEnum.SUPPORT_MAIN);
  }

  get SupportMainStatusModel() {
    return this.getModel<SupportMainStatusModel>(Neo4jLabelEnum.SUPPORT_MAIN_STATUS);
  }

  get SupportMainStatusMainNodeModel() {
    return this.getModel<SupportMainStatusMainModel>(Neo4jLabelEnum.SUPPORT_MAIN_STATUS_MAIN);
  }

  get SupportTaskModel() {
    return this.getModel<SupportModel>('Support');
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }
}

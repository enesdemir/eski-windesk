import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  CheckListModel,
  CheckListValueModel,
  CheckListValueStatusMainModel,
  CheckListValueStatusNodeModel
  // FacilityStructureVirtualTaskModel,
  // ComponentVirtualTaskModel
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class CheckListModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.CHECKLISTS,
    Neo4jLabelEnum.CHECKLIST,
    Neo4jLabelEnum.CHECK_LIST_VALUES,
    'ChecklistValueScope',
    Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS,
    Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS_MAIN
    // Neo4jLabelEnum.COMPONENT_VIRTUAL_TASK,
    // Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK

  ];
  protected readonly modulePath = 'checkLists';
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  get CheckListModel() {
    return this.getModel<CheckListModel>(Neo4jLabelEnum.CHECKLIST);
  }

  get CheckListValueModel() {
    return this.getModel<CheckListValueModel>(Neo4jLabelEnum.CHECK_LIST_VALUES);
  }
  get CheckListValueStatusMainModel() {
    return this.getModel<CheckListValueStatusMainModel>(Neo4jLabelEnum.CHECK_LIST_VALUE_STATUS_MAIN);
  }
  get CheckListValueStatusModel() {
    return this.getModel<CheckListValueStatusNodeModel>(Neo4jLabelEnum.CHECK_LIST_VALUES);
  }
  // get FacilityStructureVirtualTaskModel() {
  //   return this.getModel<FacilityStructureVirtualTaskModel>(Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK);
  // }
  // get ComponentVirtualTaskModel() {
  //   return this.getModel<ComponentVirtualTaskModel>(Neo4jLabelEnum.COMPONENT_VIRTUAL_TASK);
  // }
  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }
}

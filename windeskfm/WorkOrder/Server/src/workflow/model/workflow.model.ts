import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  WorkSpaceWorkFlowStateModel,
  WorkSpaceWorkFlowModel,
  WorkSpaceWorkFlowMainModel,
  WorkOrderRootModel,
  WorkSpaceWorkFlowCancelledStatesModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class WorkFlowModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    'WorkSpaceWorkFlowMain',
    Neo4jLabelEnum.WORKFLOW,
    Neo4jLabelEnum.STATE,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW_STATE,
    Neo4jLabelEnum.WORK_ORDER_ROOT,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW_CANCELLED_STATES
  ];
  protected readonly modulePath = 'workflow';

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
  get workSpaceWorkFlowMainModel() {
    return this.getModel<WorkSpaceWorkFlowMainModel>('WorkSpaceWorkFlowMain');
  }
  get workSpaceWorkFlowStateModel() {
    return this.getModel<WorkSpaceWorkFlowStateModel>(Neo4jLabelEnum.WORKSPACE_WORKFLOW_STATE);
  }
  get workSpaceWorkflowModel() {
    return this.getModel<WorkSpaceWorkFlowModel>(Neo4jLabelEnum.WORKSPACE_WORKFLOW);
  }
  

  get workOrderRootModel() {
    return this.getModel<WorkOrderRootModel>(Neo4jLabelEnum.WORK_ORDER_ROOT);
  }

   get workSpaceWorkFlowCancelledStatesModel() {
    return this.getModel<WorkSpaceWorkFlowCancelledStatesModel>(Neo4jLabelEnum.WORKSPACE_WORKFLOW_CANCELLED_STATES);
  }
}

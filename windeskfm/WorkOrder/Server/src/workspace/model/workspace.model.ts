import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  FolderModel,
  ProjectModel,
  UserGroupVirtualWorkSpaceModel,
  UserVirtualWorkSpaceModel,
  WorkSpaceModel,
  DocumentModel,
  WorkSpaceMainModel,
  UserMainModel,
  WorkSpaceWorkFlowMainModel,
  WorkSpaceWorkFlowStateModel,
  WorkSpaceWorkFlowModel,
  WorkOrderRootModel,
  FacilityStructureVirtualTaskModel,
  FacilityStructureMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class WorkSpaceModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.WORK_SPACE,
    Neo4jLabelEnum.FOLDER,
    Neo4jLabelEnum.PROJECT,
    Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE,
    Neo4jLabelEnum.USER_GROUP_VIRTUAL_WORKSPACE,
    Neo4jLabelEnum.DOCUMENT,
    Neo4jLabelEnum.WORK_SPACE_MAIN,
    Neo4jLabelEnum.USER_MAIN,

    Neo4jLabelEnum.WORKSPACE_WORKFLOW,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW_STATE,
    Neo4jLabelEnum.WORK_ORDER_ROOT,
    Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK,
    Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN
  ];
  protected readonly modulePath = 'workspace';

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
  get workSpaceModel() {
    return this.getModel<WorkSpaceModel>(Neo4jLabelEnum.WORK_SPACE);
  }
  get folderModel() {
    return this.getModel<FolderModel>(Neo4jLabelEnum.FOLDER);
  }
  get projectModel() {
    return this.getModel<ProjectModel>(Neo4jLabelEnum.PROJECT);
  }
  get userVirtualWorkSpaceModel() {
    return this.getModel<UserVirtualWorkSpaceModel>(Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE);
  }
  get userGroupVirtualWorkSpaceModel() {
    return this.getModel<UserGroupVirtualWorkSpaceModel>(Neo4jLabelEnum.USER_GROUP_VIRTUAL_WORKSPACE);
  }
  get documentModel() {
    return this.getModel<DocumentModel>(Neo4jLabelEnum.DOCUMENT);
  }
  get workSpaceMainModel() {
    return this.getModel<WorkSpaceMainModel>(Neo4jLabelEnum.WORK_SPACE_MAIN);
  }

  get userMainModel() {
      return this.getModel<UserMainModel>(Neo4jLabelEnum.USER_MAIN);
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

  get facilityStructureVirtualTaskModel() {
    return this.getModel<FacilityStructureVirtualTaskModel>(Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK);
  }

  get facilityStructureMainModel() {
    return this.getModel<FacilityStructureMainModel>(Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN);
  }
}

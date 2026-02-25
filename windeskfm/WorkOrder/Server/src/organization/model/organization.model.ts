import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  CheckItemsMainModel,
  CheckListMainModel,
  ClassificationModel,
  CronJobMain,
  CronJobMainModel,
  DecisionModelNotationMain,
  DecisionModelNotationMainModel,
  FeatureMainModel,
  FolderModel,
  LanguageMainModel,
  LanguageModel,
  MaintenanceMainNode,
  MaintenanceMainNodeModel,
  ProjectModel,
  ProjectTypeMainModel,
  ProjectTypeModel,
  ProjectTypesEnModel,
  ProjectTypesTrModel,
  RegulationMainModel,
  WorkOrderRootModel,
  SchedulesNodesModel,
  TaskTypeMainModel,
  UserMainModel,
  WorkFlowMain,
  WorkFlowMainModel,
  WorkFlowModel,
  WorkSpaceMainModel,
  WorkSpaceModel,
  WorkSpaceWorkFlowMainModel,
  SupportMainModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class OrganizationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.WORK_ORDER_ROOT,
    Neo4jLabelEnum.CLASSIFICATION,
    Neo4jLabelEnum.CRONJOB_MAIN,
    Neo4jLabelEnum.DECISION_MODEL_NOTATION_MAIN,
    Neo4jLabelEnum.MAINTENANCE_MAIN_NODE,
    Neo4jLabelEnum.WORKFLOW_MAIN,
    Neo4jLabelEnum.WORK_SPACE_MAIN,
    Neo4jLabelEnum.TASK_TYPE_MAIN,
    Neo4jLabelEnum.FEATURE_MAIN,
    Neo4jLabelEnum.REGULATION_MAIN,
    Neo4jLabelEnum.CHECKLISTS,
    Neo4jLabelEnum.CHECKITEMS_MAIN,
    Neo4jLabelEnum.SCHEDULES_NODES,
    Neo4jLabelEnum.USER_MAIN,
    Neo4jLabelEnum.LANGUAGE_MAIN,
    Neo4jLabelEnum.LANGUAGE,
    Neo4jLabelEnum.PROJECT_TYPE_MAIN,
    'ProjectTypesEn',
    'ProjectTypesTr',
    Neo4jLabelEnum.PROJECT_TYPE,
    Neo4jLabelEnum.SUPPORT_MAIN,
  ];
  protected readonly modulePath = 'organization';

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
  get workorderRootModel() {
    return this.getModel<WorkOrderRootModel>(Neo4jLabelEnum.WORK_ORDER_ROOT);
  }
  get classificationModel() {
    return this.getModel<ClassificationModel>(Neo4jLabelEnum.CLASSIFICATION);
  }
  get cronJobMainModel() {
    return this.getModel<CronJobMainModel>(Neo4jLabelEnum.CRONJOB_MAIN);
  }
  get decisionModelNotationMainModel() {
    return this.getModel<DecisionModelNotationMainModel>(Neo4jLabelEnum.DECISION_MODEL_NOTATION_MAIN);
  }
  get maintenanceMainNodeModel() {
    return this.getModel<MaintenanceMainNodeModel>(Neo4jLabelEnum.MAINTENANCE_MAIN_NODE);
  }
  get workFlowMainModel() {
    return this.getModel<WorkFlowMainModel>(Neo4jLabelEnum.WORKFLOW_MAIN);
  }
  get workSpaceMainNodeModel() {
    return this.getModel<WorkSpaceMainModel>(Neo4jLabelEnum.WORK_SPACE_MAIN);
  }
  get taskTypeMainModel() {
    return this.getModel<TaskTypeMainModel>(Neo4jLabelEnum.TASK_TYPE_MAIN);
  }

  get featureMainModel() {
    return this.getModel<FeatureMainModel>(Neo4jLabelEnum.FEATURE_MAIN);
  }
  get regulationMainModel() {
    return this.getModel<RegulationMainModel>(Neo4jLabelEnum.REGULATION_MAIN);
  }
  get checkListMainModel() {
    return this.getModel<CheckListMainModel>(Neo4jLabelEnum.CHECKLISTS);
  }
  get checkItemsMainModel() {
    return this.getModel<CheckItemsMainModel>(Neo4jLabelEnum.CHECKITEMS_MAIN);
  }
  get schedulesNodesModel() {
    return this.getModel<SchedulesNodesModel>(Neo4jLabelEnum.SCHEDULES_NODES);
  }

  get userMainModel() {
    return this.getModel<UserMainModel>(Neo4jLabelEnum.USER_MAIN);
  }
  get languageMainModel() {
    return this.getModel<LanguageMainModel>(Neo4jLabelEnum.LANGUAGE_MAIN);
  }
  get languageModel() {
    return this.getModel<LanguageModel>(Neo4jLabelEnum.LANGUAGE);
  }
  get projectTypeMainModel() {
    return this.getModel<ProjectTypeMainModel>(Neo4jLabelEnum.PROJECT_TYPE_MAIN);
  }
  get projectTypesEnModel() {
    return this.getModel<ProjectTypesEnModel>('ProjectTypesEn');
  }
  get projectTypesTrModel() {
    return this.getModel<ProjectTypesTrModel>('ProjectTypesTr');
  }
  get projectTypeModel() {
    return this.getModel<ProjectTypeModel>(Neo4jLabelEnum.PROJECT_TYPE);
  }

  get SupportMainModel() {
    return this.getModel<SupportMainModel>(Neo4jLabelEnum.SUPPORT_MAIN);
  }
}

import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import schema from '../types/task.type.definition';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  TaskTypeModel,
  FaultTaskModel,
  FolderModel,
  PriorityModel,
  ProjectModel,
  RequestTypeModel,
  WorkSpaceWorkFlowStateModel,
  TaskTypeTrModel,
  TaskTypeEnModel,
  TaskTypeMainModel,
  TaskTypePropertyModel,
  WoCategoryModel,
  WorkFlowModel,
  WorkSpaceModel,
  WorkSpaceWorkFlowModel,
  TaskGeneralModel,
  TaskCommonModel,
  OutSourceTaskModel,
 //IssueCanceledModel,

  //Virtual Nodes models
  SpareModel,
  ResourceModel,
  UserVirtualWorkSpaceModel,
  ComponentVirtualTaskModel,
  FacilityStructureVirtualTaskModel,
  UserMain,
  UserMainModel,
  FacilityStructureMainModel,
  ComponentMainModel,
  ResourceMainModel,
  SpareMainModel,
  SiemensMainModel,
  YysMainModel,
  ///////////////////
  NoteModel,
  EffortModel,
  TaskSequenceModel,
  UserMaterialDeliverDetailModel,
  UserMaterialUseDetailModel,
  IssueSequenceModel,
  FaultSequenceModel,
  MaterialRequestSequenceModel,
  SupportSequenceModel,
  AdditionalSupportSequenceModel,
  MaintenanceSequenceModel,
  SubSlaExtendedTimeModel,
  DocumentModel,
  ImageModel,
  PenaltyParametersModel,
  EscalationSequenceModel,
  AdditionalSupportRequestTypeModel,
  ComplaintSequenceModel


} from '../../ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class TaskModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.FAULT_TASK,
    Neo4jLabelEnum.PROJECT,
    Neo4jLabelEnum.FOLDER,
    Neo4jLabelEnum.WORK_SPACE,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW_STATE,
    Neo4jLabelEnum.WORKSPACE_WORKFLOW,
    Neo4jLabelEnum.TASK_TYPE,
    Neo4jLabelEnum.WO_CATEGORY,
    Neo4jLabelEnum.PRIORITY,
    Neo4jLabelEnum.REQUEST_TYPE,
    Neo4jLabelEnum.TASK_TYPE_MAIN,
    'TaskTypeTr',
    'TaskTypeEn',
    Neo4jLabelEnum.TASK_GENERAL,
    Neo4jLabelEnum.TASK_COMMON,

    Neo4jLabelEnum.SPARE,
    Neo4jLabelEnum.RESOURCE,
    Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE,
    Neo4jLabelEnum.COMPONENT_VIRTUAL_TASK,
    Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK,

    Neo4jLabelEnum.USER_MAIN,
    Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN,
    Neo4jLabelEnum.COMPONENT_MAIN,
    Neo4jLabelEnum.RESOURCE_MAIN,
    Neo4jLabelEnum.SPARE_MAIN,
    Neo4jLabelEnum.SIEMENS_MAIN,
    Neo4jLabelEnum.YYS_MAIN,
    Neo4jLabelEnum.NOTE,
    Neo4jLabelEnum.EFFORT,

    Neo4jLabelEnum.TASK_SEQUENCE,
    Neo4jLabelEnum.OUT_SOURCE_TASK,

    Neo4jLabelEnum.ISSUE_SEQUENCE,
    Neo4jLabelEnum.FAULT_SEQUENCE,
    Neo4jLabelEnum.MATERIAL_REQUEST_SEQUENCE,
    Neo4jLabelEnum.SUPPORT_SEQUENCE,
    Neo4jLabelEnum.ADDITIONAL_SUPPORT_SEQUENCE,
    Neo4jLabelEnum.MAINTENANCE_SEQUENCE,

    Neo4jLabelEnum.USER_MATERIAL_DELIVER_DETAIL,
    Neo4jLabelEnum.USER_MATERIAL_USE_DETAIL,
   ,
   Neo4jLabelEnum.DOCUMENT,
   Neo4jLabelEnum.IMAGE,
   Neo4jLabelEnum.SUB_SLA_EXTENDED_TIME,
   Neo4jLabelEnum.PENALTY_PARAMETERS,
   Neo4jLabelEnum.MAINTENANCE_SEQUENCE,
   Neo4jLabelEnum.ESCALATION_SEQUENCE,
   Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE,
   Neo4jLabelEnum.COMPLAINT_SEQUENCE
  ]; //TYpe isimleri

  protected readonly modulePath = 'task';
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
  get taskGeneralModel() {
    return this.getModel<TaskGeneralModel>(Neo4jLabelEnum.TASK_GENERAL);
  }
  get faultTaskModel() {
    return this.getModel<FaultTaskModel>(Neo4jLabelEnum.FAULT_TASK);
  }
  get priortyModel() {
    return this.getModel<PriorityModel>(Neo4jLabelEnum.PRIORITY);
  }
  get requestTypeModel() {
    return this.getModel<RequestTypeModel>(Neo4jLabelEnum.REQUEST_TYPE);
  }
  get woCategoryModel() {
    return this.getModel<WoCategoryModel>(Neo4jLabelEnum.WO_CATEGORY);
  }
  get taskTypeModel() {
    return this.getModel<TaskTypeModel>(Neo4jLabelEnum.TASK_TYPE);
  }
  get taskTypesModel() {
    return this.getModel<TaskTypeMainModel>(Neo4jLabelEnum.TASK_TYPE_MAIN);
  }
  get taskTypeTrModel() {
    return this.getModel<TaskTypeTrModel>('TaskTypeTr');
  }

  get taskTypeEnModel() {
    return this.getModel<TaskTypeEnModel>('TaskTypeEn');
  }

  get taskTypePropertyModel() {
    return this.getModel<TaskTypePropertyModel>(Neo4jLabelEnum.TASK_TYPE_PROPERTY);
  }

  get workFlowModel() {
    return this.getModel<WorkSpaceWorkFlowModel>(Neo4jLabelEnum.WORKSPACE_WORKFLOW);
  }
  get stateModel() {
    return this.getModel<WorkSpaceWorkFlowStateModel>(Neo4jLabelEnum.WORKSPACE_WORKFLOW_STATE);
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
  get taskCommonModel() {
    return this.getModel<TaskCommonModel>(Neo4jLabelEnum.TASK_COMMON);
  }
  get noteModel() {
    return this.getModel<NoteModel>(Neo4jLabelEnum.NOTE);
  }
  get effortModel() {
    return this.getModel<EffortModel>(Neo4jLabelEnum.EFFORT);
  }

  get documentModel() {
    return this.getModel<DocumentModel>(Neo4jLabelEnum.DOCUMENT);
  }

  get imageModel() {
    return this.getModel<ImageModel>(Neo4jLabelEnum.IMAGE);
  }

  //Virtual Nodes models (for types in common module)
  get spareModel() {
    return this.getModel<SpareModel>(Neo4jLabelEnum.SPARE);
  }
  get resourceModel() {
    return this.getModel<ResourceModel>(Neo4jLabelEnum.RESOURCE);
  }
  get userVirtualWorkSpaceModel() {
    return this.getModel<UserVirtualWorkSpaceModel>(Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE);
  }
  get componentVirtualTaskModel() {
    return this.getModel<ComponentVirtualTaskModel>(Neo4jLabelEnum.COMPONENT_VIRTUAL_TASK);
  }
  get facilityStructureVirtualTaskModel() {
    return this.getModel<FacilityStructureVirtualTaskModel>(Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK);
  }

  get userMainModel() {
    return this.getModel<UserMainModel>(Neo4jLabelEnum.USER_MAIN);
  }
  get facilityStructureMainModel() {
    return this.getModel<FacilityStructureMainModel>(Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN);
  }
  get componentMainModel() {
    return this.getModel<ComponentMainModel>(Neo4jLabelEnum.COMPONENT_MAIN);
  }
  get resourceMainModel() {
    return this.getModel<ResourceMainModel>(Neo4jLabelEnum.RESOURCE_MAIN);
  }
  get spareMainModel() {
    return this.getModel<SpareMainModel>(Neo4jLabelEnum.SPARE_MAIN);
  }

  get siemensMainModel() {
    return this.getModel<SiemensMainModel>(Neo4jLabelEnum.SIEMENS_MAIN);
  }

  get yysMainModel() {
    return this.getModel<YysMainModel>(Neo4jLabelEnum.YYS_MAIN);
  }

  get TaskSequenceModel() {
    return this.getModel<TaskSequenceModel>(Neo4jLabelEnum.TASK_SEQUENCE);
  }

  get IssueSequenceModel() {
    return this.getModel<IssueSequenceModel>(Neo4jLabelEnum.ISSUE_SEQUENCE);
  }

  get FaultSequenceModel() {
    return this.getModel<FaultSequenceModel>(Neo4jLabelEnum.FAULT_SEQUENCE);
  }
  get SupportSequenceModel() {
    return this.getModel<SupportSequenceModel>(Neo4jLabelEnum.SUPPORT_SEQUENCE);
  }
   get ComplaintSequenceModel() {
    return this.getModel<ComplaintSequenceModel>(Neo4jLabelEnum.COMPLAINT_SEQUENCE);
  }
  get AdditionalSupportSequenceModel() {
    return this.getModel<AdditionalSupportSequenceModel>(Neo4jLabelEnum.ADDITIONAL_SUPPORT_SEQUENCE);
  }
  get MaterialRequestSequenceModel() {
    return this.getModel<MaterialRequestSequenceModel>(Neo4jLabelEnum.MATERIAL_REQUEST_SEQUENCE);
  }
  get MaintenanceSequenceModel() {
    return this.getModel<MaintenanceSequenceModel>(Neo4jLabelEnum.MAINTENANCE_SEQUENCE);
  }

  get outSourceTaskModel() {
    return this.getModel<OutSourceTaskModel>(Neo4jLabelEnum.OUT_SOURCE_TASK);
  }

  get additionalSupportRequestTypeModel() {
    return this.getModel<AdditionalSupportRequestTypeModel>(Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE);
  }

  //other models (for types in common module)
  get userMaterialDeliverDetailModel() {
    return this.getModel<UserMaterialDeliverDetailModel>(Neo4jLabelEnum.USER_MATERIAL_DELIVER_DETAIL);
  }
  get userMaterialUseDetailModel() {
    return this.getModel<UserMaterialUseDetailModel>(Neo4jLabelEnum.USER_MATERIAL_USE_DETAIL);
  }

 get subSlaExtendedTimeModel() {
  return this.getModel<SubSlaExtendedTimeModel>(Neo4jLabelEnum.SUB_SLA_EXTENDED_TIME);
 }

  get penaltyParametersModel() {
     return this.getModel<PenaltyParametersModel>(Neo4jLabelEnum.PENALTY_PARAMETERS);
   }

   get EscalationSequenceModel() {
    return this.getModel<EscalationSequenceModel>(Neo4jLabelEnum.ESCALATION_SEQUENCE);
  }  


}

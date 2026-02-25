import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';

import {
  ChangeReasonModel,
  ChangeRiskModel,
  ChangeTypeModel,
  ChannelSourceModel,
  HardwareModel,
  ImpactModel,
  InvestigationReasonModel,
  IssueRequestTypeModel,
  PriorityModel,
  RequestedSubjectTypeModel,
  RequestTypeModel,
  ServiceDeskTeamModel,
  SoftwareModel,
  SupportTypeModel,
  SupportWoCategoryModel,
  TaskClassModel,
  TaskExecutionTypeModel,
  WoCategoryModel,
  WorkSpaceTypeModel,
  RootCauseModel,
  WorkOrderRootCauseModel,
  SupportRootCauseModel,
  AdditionalSupportRequestTypeModel,
  PenaltyModel,
  MaterialRequestCategoryModel,
  ClassificationModel,
  MaterialRequestCategoryEnModel,
  MaterialRequestCategoryTrModel
} from 'src/ogm/types/type-definition.ogm.GENERIC';
@Injectable()
export class ClassificationModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.CHANGE_REASON,
    Neo4jLabelEnum.CHANGE_RISK,
    Neo4jLabelEnum.CHANGE_TYPE,
    Neo4jLabelEnum.CHANNEL_SOURCE,
    Neo4jLabelEnum.HARDWARE,
    Neo4jLabelEnum.IMPACT,
    Neo4jLabelEnum.INVETIGATION_REASON,
    Neo4jLabelEnum.REQUEST_SUBJECT_TYPE,
    Neo4jLabelEnum.SERVICE_DESK_TEAM,
    Neo4jLabelEnum.SOFTWARE,
    Neo4jLabelEnum.TASK_CLASS,
    Neo4jLabelEnum.TASK_EXECUTION_TYPE,
    Neo4jLabelEnum.PRIORITY,
    Neo4jLabelEnum.WORK_SPACE_TYPE,
    Neo4jLabelEnum.REQUEST_TYPE,
    Neo4jLabelEnum.WO_CATEGORY,
    Neo4jLabelEnum.CHANGE_REASON + 'Tr',
    Neo4jLabelEnum.CHANGE_RISK + 'Tr',
    Neo4jLabelEnum.CHANGE_TYPE + 'Tr',
    Neo4jLabelEnum.CHANNEL_SOURCE + 'Tr',
    Neo4jLabelEnum.HARDWARE + 'Tr',
    Neo4jLabelEnum.IMPACT + 'Tr',
    Neo4jLabelEnum.INVETIGATION_REASON + 'Tr',
    Neo4jLabelEnum.REQUEST_SUBJECT_TYPE + 'Tr',
    Neo4jLabelEnum.SERVICE_DESK_TEAM + 'Tr',
    Neo4jLabelEnum.SOFTWARE + 'Tr',
    Neo4jLabelEnum.TASK_CLASS + 'Tr',
    Neo4jLabelEnum.TASK_EXECUTION_TYPE + 'Tr',
    Neo4jLabelEnum.PRIORITY + 'Tr',
    Neo4jLabelEnum.WORK_SPACE_TYPES + 'Tr',
    Neo4jLabelEnum.REQUEST_TYPE + 'Tr',
    Neo4jLabelEnum.WO_CATEGORY + 'Tr',
    Neo4jLabelEnum.CHANGE_REASON + 'En',
    Neo4jLabelEnum.CHANGE_RISK + 'En',
    Neo4jLabelEnum.CHANGE_TYPE + 'En',
    Neo4jLabelEnum.CHANNEL_SOURCE + 'En',
    Neo4jLabelEnum.HARDWARE + 'En',
    Neo4jLabelEnum.IMPACT + 'En',
    Neo4jLabelEnum.INVETIGATION_REASON + 'En',
    Neo4jLabelEnum.REQUEST_SUBJECT_TYPE + 'En',
    Neo4jLabelEnum.SERVICE_DESK_TEAM + 'En',
    Neo4jLabelEnum.SOFTWARE + 'En',
    Neo4jLabelEnum.TASK_CLASS + 'En',
    Neo4jLabelEnum.TASK_EXECUTION_TYPE + 'En',
    Neo4jLabelEnum.PRIORITY + 'En',
    Neo4jLabelEnum.WORK_SPACE_TYPES + 'En',
    Neo4jLabelEnum.REQUEST_TYPE + 'En',
    Neo4jLabelEnum.WO_CATEGORY + 'En',
    Neo4jLabelEnum.ISSUE_REQUEST_TYPE,
    Neo4jLabelEnum.SUPPORT_TYPE,
    Neo4jLabelEnum.SUPPORT_WO_CATEGORY,
    
    Neo4jLabelEnum.ROOT_CAUSE,
    Neo4jLabelEnum.ROOT_CAUSE + 'Tr',
    Neo4jLabelEnum.ROOT_CAUSE + 'En',

    Neo4jLabelEnum.WORKORDER_ROOT_CAUSE,
    Neo4jLabelEnum.WORKORDER_ROOT_CAUSE + 'Tr',
    Neo4jLabelEnum.WORKORDER_ROOT_CAUSE + 'En',

    Neo4jLabelEnum.SUPPORT_ROOT_CAUSE,
    Neo4jLabelEnum.SUPPORT_ROOT_CAUSE + 'Tr',
    Neo4jLabelEnum.SUPPORT_ROOT_CAUSE + 'En',

    Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE,
    Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE + 'Tr',
    Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE + 'En',
    Neo4jLabelEnum.PENALTY,
    Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY,
    Neo4jLabelEnum.CLASSIFICATION

   
  

  ];
  protected readonly modulePath = 'classification';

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


   get changeReasonModel() {
    return this.getModel<ChangeReasonModel>(Neo4jLabelEnum.CHANGE_REASON);
   }
  get changeRiskModel() {
    return this.getModel<ChangeRiskModel>(Neo4jLabelEnum.CHANGE_RISK);
  }
  get changeTypeModel() {
    return this.getModel<ChangeTypeModel>(Neo4jLabelEnum.CHANGE_TYPE);
  }
  get channelSourceModel() {
    return this.getModel<ChannelSourceModel>(Neo4jLabelEnum.CHANNEL_SOURCE);
  }
  get hardwareModel() {
    return this.getModel<HardwareModel>(Neo4jLabelEnum.HARDWARE);
  }
  get impactModel() {
    return this.getModel<ImpactModel>(Neo4jLabelEnum.IMPACT);
  }
  get investigationReasonModel() {
    return this.getModel<InvestigationReasonModel>(Neo4jLabelEnum.INVETIGATION_REASON);
  }
  get priorityModel() {
    return this.getModel<PriorityModel>(Neo4jLabelEnum.PRIORITY);
  }

  get requestTypeModel() {
    return this.getModel<RequestTypeModel>(Neo4jLabelEnum.REQUEST_TYPE);
  }
  get requestedSubjectTypeModel() {
    return this.getModel<RequestedSubjectTypeModel>(Neo4jLabelEnum.REQUESTED_SUBJECT_TYPE);
  }
  get serviceDeskTeamModel() {
    return this.getModel<ServiceDeskTeamModel>(Neo4jLabelEnum.SERVICE_DESK_TEAM);
  }
  get softwareModel() {
    return this.getModel<SoftwareModel>(Neo4jLabelEnum.SOFTWARE);
  }
  get taskClassModel() {
    return this.getModel<TaskClassModel>(Neo4jLabelEnum.TASK_CLASS);
  }

  get taskExecutionTypeModel() {
    return this.getModel<TaskExecutionTypeModel>(Neo4jLabelEnum.TASK_EXECUTION_TYPE);
  }
  get woCategoryModel() {
    return this.getModel<WoCategoryModel>(Neo4jLabelEnum.WO_CATEGORY);
  }
  get workSpaceTypeModel() {
    return this.getModel<WorkSpaceTypeModel>(Neo4jLabelEnum.WORK_SPACE_TYPE);
  }

  get issueRequestTypeModel() {
    return this.getModel<IssueRequestTypeModel>(Neo4jLabelEnum.ISSUE_REQUEST_TYPE);
  }

  get supportTypeModel() {
    return this.getModel<SupportTypeModel>(Neo4jLabelEnum.SUPPORT_TYPE);
  }
  get supportWoCategoryModel() {
    return this.getModel<SupportWoCategoryModel>(Neo4jLabelEnum.SUPPORT_WO_CATEGORY);
  }
  get rootCauseModel() {
    return this.getModel<RootCauseModel>(Neo4jLabelEnum.ROOT_CAUSE);
  }

  get workOrderRootCauseModel() {
    return this.getModel<WorkOrderRootCauseModel>(Neo4jLabelEnum.WORKORDER_ROOT_CAUSE);
  }

  get supportRootCauseModel() {
    return this.getModel<SupportRootCauseModel>(Neo4jLabelEnum.SUPPORT_ROOT_CAUSE);
  }

  get additionalSupportRequestTypeModel() {
    return this.getModel<AdditionalSupportRequestTypeModel>(Neo4jLabelEnum.ADDITIONAL_SUPPORT_REQUEST_TYPE);
  }

  get penaltyModel() {
    return this.getModel<PenaltyModel>(Neo4jLabelEnum.PENALTY);
  }

  //gerekise burada;  yukarıdaki modellerin 'Tr' ve 'En'  child ları da yaratılacak


  // get trustedPriortyQueryModel() {
  //   return this.getModel<TrustedPriorityQueryModel>('TrustedPriorityQuery');
  // }
  // get trustedIssueRequestTypeQueryModel() {
  //   return this.getModel<TrustedIssueRequestTypeQueryModel>(Neo4jLabelEnum.TRUSTED_ISSUE_REQUEST_TYPE_QUERY);
  // }
  // get trustedRequestTypeQueryModel() {
  //   return this.getModel<TrustedRequestTypeQueryModel>('TrustedRequestTypeQuery');
  // }
  // get trustedRequestedSubjectTypeQueryModel() {
  //   return this.getModel<TrustedRequestedSubjectTypeQueryModel>('TrustedRequestedSubjectTypeQuery');
  // }
  // get trustedSupportTypeQueryModel() {
  //   return this.getModel<TrustedSupportTypeQueryModel>('TrustedSupportTypeQuery');
  // }
  // get trustedWoCategoryQueryModel() {
  //   return this.getModel<TrustedWoCategoryQueryModel>('TrustedWoCategoryQuery');
  // }
  // get trustedSupportWoCategoryQueryModel() {
  //   return this.getModel<TrustedSupportWoCategoryQueryModel>('TrusteSupportdWoCategoryQuery');
  // }

 get materialRequestCategoryModel() {
    return this.getModel<MaterialRequestCategoryModel>(Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY);
  }

 get classificationModel() {
    return this.getModel<ClassificationModel>(Neo4jLabelEnum.CLASSIFICATION);
  }

  get materialRequestCategoryEnModel() {
    return this.getModel<MaterialRequestCategoryEnModel>(Neo4jLabelEnum.MATERIAL_REQUEST_CATEGORY);
  }
 
}

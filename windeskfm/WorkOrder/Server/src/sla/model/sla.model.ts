import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  SlaMainModel,
  SlaModel,
  SubSlaModel,
  SLAPenaltyEquationModel,
  UserGroupVirtualWorkSpaceModel,
  PenaltyParametersModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class SlaModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.SLA,
    Neo4jLabelEnum.SUB_SLA,
    Neo4jLabelEnum.SLA_MAIN,
    Neo4jLabelEnum.USER_GROUP_VIRTUAL_WORKSPACE,
    Neo4jLabelEnum.SLA_PENALTY_EQUATION,
    Neo4jLabelEnum.PENALTY_PARAMETERS,
  ]; //TYpe isimleri
  protected readonly modulePath = 'sla';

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
  get slaMainModel() {
    return this.getModel<SlaMainModel>(Neo4jLabelEnum.SLA_MAIN);
  }
  get slaModel() {
    return this.getModel<SlaModel>(Neo4jLabelEnum.SLA);
  }
  get subSlaModel() {
    return this.getModel<SubSlaModel>(Neo4jLabelEnum.SUB_SLA);
  }
  get userGroupVirtualWorkSpaceModel() {
    return this.getModel<UserGroupVirtualWorkSpaceModel>(Neo4jLabelEnum.USER_GROUP_VIRTUAL_WORKSPACE);
  }
  get equationModel() {
    return this.getModel<SLAPenaltyEquationModel>(Neo4jLabelEnum.SLA_PENALTY_EQUATION);
  }
  get penaltyParametersModel() {
    return this.getModel<PenaltyParametersModel>(Neo4jLabelEnum.PENALTY_PARAMETERS);
  }
}

import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';

import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CallModel, CallSequenceModel, DocumentModel, ImageModel, AppointmentTaskModel, AppointmentHistoryModel } from '../../ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class CallModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.CALL,
    Neo4jLabelEnum.CALL_SEQUENCE,
    Neo4jLabelEnum.DOCUMENT,
    Neo4jLabelEnum.IMAGE,
    Neo4jLabelEnum.APPOINTMENT_TASK,
    Neo4jLabelEnum.APPOINTMENT_HISTORY,
    Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE,
    Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK,
  ]; //TYpe isimleri

  protected readonly modulePath = 'call';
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
  get callModel() {
    return this.getModel<CallModel>(Neo4jLabelEnum.CALL);
  }

  get callSequenceModel() {
    return this.getModel<CallSequenceModel>(Neo4jLabelEnum.CALL_SEQUENCE);
  }

  get imageModel() {
    return this.getModel<ImageModel>(Neo4jLabelEnum.IMAGE);
  }

  get documentModel() {
    return this.getModel<DocumentModel>(Neo4jLabelEnum.DOCUMENT);
  }

  get appointmentTaskModel() {
    return this.getModel<AppointmentTaskModel>(Neo4jLabelEnum.APPOINTMENT_TASK);
  }

  get appointmentHistoryModel() {
    return this.getModel<AppointmentHistoryModel>(Neo4jLabelEnum.APPOINTMENT_HISTORY);
  }

  get userVirtualWorkspaceModel() {
    return this.getModel(Neo4jLabelEnum.USER_VIRTUAL_WORKSPACE);
  }

  get facilityStructureVirtualTaskModel() {
    return this.getModel(Neo4jLabelEnum.FACILITY_STRUCTURE_VIRTUAL_TASK);
  } 

}

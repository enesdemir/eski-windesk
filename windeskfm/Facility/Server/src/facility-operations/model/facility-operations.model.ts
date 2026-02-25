import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { DivideOperationModel, FacilityOperationModel, FacilityOperationsMainModel } from 'src/ogm/types/type-definition.ogm.GENERIC';



@Injectable()
export class FacilityOperationsModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN,Neo4jLabelEnum.FACILITY_OPERATION,Neo4jLabelEnum.DIVIDE_OPERATION]; //TYpe isimleri
  protected readonly modulePath = 'facility-operations';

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
  get facilityOperationModel() {
    return this.getModel<FacilityOperationModel>(Neo4jLabelEnum.FACILITY_OPERATION);
  }

  get FacilityOperationsMainModel() {
    return this.getModel<FacilityOperationsMainModel>(Neo4jLabelEnum.FACILITY_OPERATIONS_MAIN);
  }

  get divideOperationModel() {
    return this.getModel<DivideOperationModel>(Neo4jLabelEnum.DIVIDE_OPERATION);
  }
}

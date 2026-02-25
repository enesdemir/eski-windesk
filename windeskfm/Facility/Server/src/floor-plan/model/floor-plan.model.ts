import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { FloorPlanModel, MappedSpaceModel } from '../../ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class FloorPlanModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.FLOOR_PLAN,
    Neo4jLabelEnum.MAPPED_SPACE,
  ]; //TYpe isimleri

  protected readonly modulePath = 'floor-plan';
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
  get floorPlanModel() {
    return this.getModel<FloorPlanModel>(Neo4jLabelEnum.FLOOR_PLAN); // Todo: Change this to the correct model
  }

  get mappedSpacesModel() {
    return this.getModel<MappedSpaceModel>(Neo4jLabelEnum.MAPPED_SPACE); // Todo: Change this to the correct model
  }
  
}

import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { BlockModel, BuildingModel, SpaceModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class FacilityStructuresModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [Neo4jLabelEnum.SPACE, Neo4jLabelEnum.BUILDING, Neo4jLabelEnum.BLOCK ]; // Type names
  protected readonly modulePath = 'facility-structures';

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
  get spaceModel() {
    return this.getModel<SpaceModel>(Neo4jLabelEnum.SPACE);
  }
  get buildingModel() {
    return this.getModel<BuildingModel>(Neo4jLabelEnum.BUILDING);
  }

  get blockModel() {
    return this.getModel<BlockModel>(Neo4jLabelEnum.BLOCK);
  }
}

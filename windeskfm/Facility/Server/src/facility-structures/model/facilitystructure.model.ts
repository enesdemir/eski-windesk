import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { BlockModel, FloorModel, SpaceModel } from '../../ogm/types/type-definition.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class TaskModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.FLOOR,
    Neo4jLabelEnum.SPACE,
    Neo4jLabelEnum.BLOCK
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
  get spaceModel() {
    return this.getModel<SpaceModel>(Neo4jLabelEnum.SPACE);
  }
 
  get floorModel() {
    return this.getModel<FloorModel>(Neo4jLabelEnum.FLOOR);
  }

   get blockModel() {
    return this.getModel<BlockModel>(Neo4jLabelEnum.BLOCK);
  }
}

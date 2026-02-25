import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { DesigoMainModel, DesigoModel, MAHALTYPEModel } from 'src/ogm/types/type-definition.ogm.GENERIC';




@Injectable()
export class DesigoModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.DESIGO_MAIN,
    Neo4jLabelEnum.DESIGO,
  ];
  protected readonly modulePath = 'desigoCC';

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

  get DesigoMainModel() {
    return this.getModel<DesigoMainModel>(Neo4jLabelEnum.DESIGO_MAIN);
    return null
  }

  get DesigoModel() {
    return this.getModel<DesigoModel>(Neo4jLabelEnum.DESIGO);
    return null
  }



}

import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { PeriodModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class PeriodModelClass extends BaseModel implements OnApplicationBootstrap {
  protected nodeLabels: string[] | Neo4jLabelEnum[];
  protected readonly typeName = ['Period'];
  protected readonly modulePath = 'Period';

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

  get PeriodModel() {
    return this.getModel<PeriodModel>('Period');
  }
}

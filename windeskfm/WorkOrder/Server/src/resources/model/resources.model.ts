import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { WorkSpaceEnvironmentModel } from 'src/ogm/types/type-definition.ogm.GENERIC';


@Injectable()
export class WorkSpaceEnvironmentModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.WORKSPACE_ENVIRONMENT
   
  ];
  protected readonly modulePath = 'resources';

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
  get WorkSpaceEnvironmentModel() {
    return this.getModel<WorkSpaceEnvironmentModel>(Neo4jLabelEnum.WORKSPACE_ENVIRONMENT);
  }
 
}

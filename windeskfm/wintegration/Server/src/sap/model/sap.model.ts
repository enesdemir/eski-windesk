import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { MAHALTYPEModel } from 'src/ogm/types/type-definition.ogm.GENERIC';




@Injectable()
export class SapModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    // Neo4jLabelEnum.EMPLOYEE,
    'MAHALTYPE',
  ];
  protected readonly modulePath = 'sap';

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

   

   get MAHALTYPEModel() {
    return this.getModel<MAHALTYPEModel>('MAHALTYPE');
   }

  
  
}

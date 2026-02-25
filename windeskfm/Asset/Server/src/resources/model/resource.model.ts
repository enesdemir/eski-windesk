import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { Neo4jLabelEnum } from "src/common/const/neo4j.label.enum";
import BaseModel from "src/common/model/BaseModel";
import { OgmService } from "src/ogm/ogm.service";
import { ResourceModel, ResourceTypeModel } from '../../ogm/types/type-definition.ogm.GENERIC';
// import { ResourceModel, ResourceTypeModel } from "src/ogm/types/type-definition.ogm.GENERIC";   ?? neden çalışmıyor  ???



@Injectable()
export class ResourceModelClass extends BaseModel implements OnApplicationBootstrap {


    protected readonly nodeLabels = [Neo4jLabelEnum.RESOURCE,Neo4jLabelEnum.RESOURCE_TYPE]
    //,Neo4jLabelEnum.TYPE, 'ResourceTypeTr', 'ResourceTypeEn','WareHouseVirtual'];

    protected readonly modulePath = 'resource';


    constructor(protected readonly ogmService: OgmService) {
        super(ogmService);
      }


      async onApplicationBootstrap() {
        try {
          await this.initModel();
        } catch (e) {
          throw e;
        }
      }


  get resourceModel() {
    return this.getModel<ResourceModel>(Neo4jLabelEnum.RESOURCE);
  }

  get resourceTypeModel() {
    return this.getModel<ResourceTypeModel>(Neo4jLabelEnum.RESOURCE_TYPE);
  }

  // get resourceTypeEnModel() {
  //   return this.getModel<ResourceTypeEnModel>('ResourceTypeEn');
  // }

  // get resourceTypeTrModel() {
  //   return this.getModel<ResourceTypeTrModel>('ResourceTypeTr');
  // }

}
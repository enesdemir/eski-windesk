import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { Neo4jLabelEnum } from "../../common/const/neo4j.label.enum";
import BaseModel from "../../common/model/BaseModel";
import { OgmService } from "../../ogm/ogm.service";
import { SpareModel, SpareTypeEnModel, SpareTypeModel,
   SpareTypeTrModel, TypeModel, WareHouseVirtualModel } 
   from '../../ogm/types/type-definition.ogm.GENERIC';
//import { SpareModel, SpareTypeEnModel, SpareTypeModel, SpareTypeTrModel, TypeModel, WareHouseVirtualModel } from "../types/spare.ogm.GENERIC";


@Injectable()
export class SpareModelClass extends BaseModel implements OnApplicationBootstrap {


    protected readonly nodeLabels = [Neo4jLabelEnum.TYPE,Neo4jLabelEnum.SPARE,Neo4jLabelEnum.SPARE_TYPE, 'SpareTypeTr', 'SpareTypeEn','WareHouseVirtual'];

    protected readonly modulePath = 'spare';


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


  get spareModel() {
    return this.getModel<SpareModel>(Neo4jLabelEnum.SPARE);
  }

  get typeModel() {
    return this.getModel<TypeModel>(Neo4jLabelEnum.TYPE);
  }

  get wareHouseVirtualModel() {
    return this.getModel<WareHouseVirtualModel>('WareHouseVirtual');
  }

  get spareTypeModel() {
    return this.getModel<SpareTypeModel>(Neo4jLabelEnum.SPARE_TYPE);
  }

  get spareTypeEnModel() {
    return this.getModel<SpareTypeEnModel>('SpareTypeEn');
  }

  get spareTypeTrModel() {
    return this.getModel<SpareTypeTrModel>('SpareTypeTr');
  }

}
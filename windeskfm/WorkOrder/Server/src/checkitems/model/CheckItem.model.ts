import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
// import schema from '../types/checkitem.type.definition.ts3';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { CheckItemValueModel, CheckItemModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class CheckItemModelClass extends BaseModel implements OnApplicationBootstrap {
  readonly nodeLabels = [Neo4jLabelEnum.CHECKITEM, Neo4jLabelEnum.CHECKITEMS_MAIN, Neo4jLabelEnum.CHECK_ITEM_VALUES];
  protected readonly modulePath = 'checkitems';

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  // get CheckItemModel() {
  //   return this.getModel<CheckItemModel>(Neo4jLabelEnum.CHECKITEM);
  // }

  get CheckItemValueModel() {
    return this.getModel<CheckItemValueModel>(Neo4jLabelEnum.CHECK_ITEM_VALUES);
  }

  get CheckItemModel() {
    return this.getModel<CheckItemModel>(Neo4jLabelEnum.CHECKITEM);
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }
}

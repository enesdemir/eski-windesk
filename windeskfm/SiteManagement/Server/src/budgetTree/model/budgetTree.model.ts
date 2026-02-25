import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { BudgetMainModel, BudgetSubModel, BudgetTreeModel, SiteModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class BudgetTreeModelClass extends BaseModel implements OnApplicationBootstrap {
  protected nodeLabels: string[] | Neo4jLabelEnum[];
  protected readonly typeName = ['BudgetTree', 'BudgetMain', 'BudgetSub', 'Site'];
  protected readonly modulePath = 'BudgetTree';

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

  get SiteModel() {
    return this.getModel<SiteModel>('Site');
  }
  get BudgetTreeModel() {
    return this.getModel<BudgetTreeModel>('BudgetTree');
  }
  get BudgetMainModel() {
    return this.getModel<BudgetMainModel>('BudgetMain');
  }
  get BudgetSubModel() {
    return this.getModel<BudgetSubModel>('BudgetSub');
  }
}

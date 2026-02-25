import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { BudgetModel, DebtModel, SiteModel } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class DebtModelClass extends BaseModel implements OnApplicationBootstrap {
  protected nodeLabels: string[] | Neo4jLabelEnum[];
  protected readonly typeName = ['Debt', 'Site', 'Budget'];
  protected readonly modulePath = 'Debt';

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

  get DebtModel() {
    return this.getModel<DebtModel>('Debt');
  }
  get SiteModel() {
    return this.getModel<SiteModel>('Site');
  }
  get BudgetModel() {
    return this.getModel<BudgetModel>('Budget');
  }
}

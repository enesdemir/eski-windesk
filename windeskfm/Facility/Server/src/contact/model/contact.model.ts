import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import BaseModel from 'src/common/model/BaseModel';
import { OgmService } from 'src/ogm/ogm.service';
import { ContactMainModel, ContactModel, OmniClass34Model } from 'src/ogm/types/type-definition.ogm.GENERIC';



@Injectable()
export class ContactModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [Neo4jLabelEnum.CONTACT_MAIN, Neo4jLabelEnum.CONTACT,  Neo4jLabelEnum.OMNICLASS_34,
    Neo4jLabelEnum.OMNICLASS_34_EN,
    Neo4jLabelEnum.OMNICLASS_34_TR,]; //TYpe isimleri
  protected readonly modulePath = 'contact';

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
  get contactModel() {
    return this.getModel<ContactModel>(Neo4jLabelEnum.CONTACT);
  }

  get contactMainModel() {
    return this.getModel<ContactMainModel>(Neo4jLabelEnum.CONTACT_MAIN);
  }

   get omniclass34Model() {
    return this.getModel<OmniClass34Model>(Neo4jLabelEnum.OMNICLASS_34);
   }

  // get weekdayModel() {
  //   return this.getModel<WeekdayMain_enModel>(Neo4jLabelEnum.WEEKDAY_EN);
  // }
}

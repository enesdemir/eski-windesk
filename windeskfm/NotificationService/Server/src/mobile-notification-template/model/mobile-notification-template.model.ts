import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { Neo4jLabelEnum } from "../../common/const/neo4j.label.enum";
import { OgmService } from "../../ogm/ogm.service";
import { MobileNotificationTemplateMainModel, MobileNotificationTemplateModel } from "src/ogm/types/type-definition.ogm.GENERIC";
import BaseModel from "src/common/model/BaseModel";


@Injectable()
export class MobileNotificationTemplateModelClass extends BaseModel implements OnApplicationBootstrap {


    protected readonly nodeLabels = [Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE,Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE_MAIN];

    protected readonly modulePath = 'mobile-notification-template';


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


  get mobileNotificationTemplateModel() {
    return this.getModel<MobileNotificationTemplateModel>(Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE);
  }

  get mobileNotificationTemplatesMainModel() {
    return this.getModel<MobileNotificationTemplateMainModel>(Neo4jLabelEnum.MOBILE_NOTIFICATION_TEMPLATE_MAIN);
  }


}
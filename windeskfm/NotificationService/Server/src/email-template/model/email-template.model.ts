import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { Neo4jLabelEnum } from "../../common/const/neo4j.label.enum";
import { OgmService } from "../../ogm/ogm.service";
import { EmailTemplateMainModel, EmailTemplateModel } from "src/ogm/types/type-definition.ogm.GENERIC";
import BaseModel from "src/common/model/BaseModel";


@Injectable()
export class EmailTemplateModelClass extends BaseModel implements OnApplicationBootstrap {


    protected readonly nodeLabels = [Neo4jLabelEnum.EMAIL_TEMPLATE,Neo4jLabelEnum.EMAIL_TEMPLATE_MAIN,Neo4jLabelEnum.VIRTUAL];

    protected readonly modulePath = 'email-template';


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


  get emailTemplateModel() {
    return this.getModel<EmailTemplateModel>(Neo4jLabelEnum.EMAIL_TEMPLATE);
  }

  get emailTemplatesMainModel() {
    return this.getModel<EmailTemplateMainModel>(Neo4jLabelEnum.EMAIL_TEMPLATE_MAIN);
  }


}
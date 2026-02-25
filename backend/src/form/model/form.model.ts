import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { OGM } from 'sgnm-graphql-ogm';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  FormMainModel,
  FormModel,
  FormResponseModel,
  FormRevisionModel,
  FormTypeModel,
} from '../../type-definition.ogm.GENERIC';

@Injectable()
export class FormModelClass implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.FORM_MAIN,
    Neo4jLabelEnum.FORM_TYPE,
    Neo4jLabelEnum.FORM,
    Neo4jLabelEnum.FORM_REVISION,
    Neo4jLabelEnum.FORM_RESPONSE,
  ];
  protected readonly modulePath = 'form';
  protected models: { [key: string]: any } = {};
  protected ogm: OGM;
  constructor(protected readonly ogmService: any) {}

  get FormMainModel() {
    return this.getModel<FormMainModel>(Neo4jLabelEnum.FORM_MAIN);
  }

  get FormTypeModel() {
    return this.getModel<FormTypeModel>(Neo4jLabelEnum.FORM_TYPE);
  }

  get FormModel() {
    return this.getModel<FormModel>(Neo4jLabelEnum.FORM);
  }

  get FormRevisionModel() {
    return this.getModel<FormRevisionModel>(Neo4jLabelEnum.FORM_REVISION);
  }

  get FormResponseModel() {
    return this.getModel<FormResponseModel>(Neo4jLabelEnum.FORM_RESPONSE);
  }

  async onApplicationBootstrap() {
    try {
      await this.initModel();
    } catch (e) {
      throw e;
    }
  }

  async initModel() {
    try {
      this.ogm = this.ogmService.OGM;
      this.nodeLabels.map((modelLabel) => {
        this.models[modelLabel] = this.ogm.model(modelLabel);
      });
    } catch (e) {
      console.log(`OGM Initialization of ${this.modulePath} failed`);
      throw e;
    }
  }

  getModel<T>(nodeLabel: string): T {
    try {
      if (Object.keys(this.models).includes(nodeLabel))
        return this.models[nodeLabel];
      throw new Error('Requested model not found');
    } catch (e: unknown) {
      throw e;
    }
  }
}

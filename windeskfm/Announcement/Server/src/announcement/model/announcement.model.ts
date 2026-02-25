import { Injectable, OnApplicationBootstrap, OnModuleInit } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import schema from '../types/announcement.type.defination';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { ConfigService } from '@nestjs/config/dist/config.service';
import {
  AnnouncementIntegrationModel,
  AnnouncementMainModel,
  AnnouncementModel,
  AnnouncementIntegrationMainModel,
} from '../types/announcement.ogm.GENERIC';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class AnnouncementModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.ANNOUNCEMENT_MAIN,
    Neo4jLabelEnum.ANNOUNCEMENT,
    Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON,
    Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON_MAIN,
  ];
  protected readonly modulePath = 'announcement';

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

  get AnnouncementModel() {
    return this.getModel<AnnouncementModel>(Neo4jLabelEnum.ANNOUNCEMENT);
  }

  get AnnouncementMainModel() {
    return this.getModel<AnnouncementMainModel>(Neo4jLabelEnum.ANNOUNCEMENT_MAIN);
  }

  get AnnouncementIntegrationModel() {
    return this.getModel<AnnouncementIntegrationModel>(Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON);
  }

  get AnnouncementIntegrationMainModel() {
    return this.getModel<AnnouncementIntegrationMainModel>(Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON_MAIN);
  }
}

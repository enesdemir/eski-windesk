import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { OgmService } from 'src/ogm/ogm.service';
import {
  DayModel,
  SlaCalendarModel,
  SlaModel,
  SubSlaModel,
  WeekdayMainModel,
  WeekdayMain_enModel,
  WorkingHoursModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class SlaCalendarModelClass extends BaseModel implements OnApplicationBootstrap {
  protected readonly nodeLabels = [
    Neo4jLabelEnum.SLA_CALENDAR,
    Neo4jLabelEnum.WEEKDAY_EN,
    Neo4jLabelEnum.DAY,
    Neo4jLabelEnum.WORKING_HOURS,
  ]; //TYpe isimleri
  protected readonly modulePath = 'slaCalendar';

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
  get slaCalendarModel() {
    return this.getModel<SlaCalendarModel>(Neo4jLabelEnum.SLA_CALENDAR);
  }

  get dayModel() {
    return this.getModel<DayModel>(Neo4jLabelEnum.DAY);
  }

  get weekdayModel() {
    return this.getModel<WeekdayMain_enModel>(Neo4jLabelEnum.WEEKDAY_EN);
  }

  get workingHoursModel() {
    return this.getModel<WorkingHoursModel>(Neo4jLabelEnum.WORKING_HOURS);
  }
}


import { Module } from '@nestjs/common';

import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OgmService } from 'src/ogm/ogm.service';
import { SlaCalendarModelClass } from './model/sla.calendar.model';
import { SlaCalendarRepository } from './sla.calendar.repository';
import { SlaCalendarResolver } from './sla.calendar.resolver';
import { SlaCalendarService } from './sla.calendar.service';
import { OgmModule } from 'src/ogm/ogm.module';



@Module({
  imports: [OgmModule],
  controllers: [],
  providers: [
    SlaCalendarResolver,
    SlaCalendarModelClass,
    SlaCalendarService,
    {
      provide: RepositoryEnums.SLA_CALENDAR,
      useClass: SlaCalendarRepository,
    },
  ],
  exports: [],
})
export class SlaCalendarModule {}

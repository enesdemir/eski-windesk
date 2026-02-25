import { Injectable } from "@nestjs/common";
import { SlaInterface } from "src/common/interface/sla.interface";
import { OgmService } from "src/ogm/ogm.service";
import { SlaCalendar } from "./entities/sla.calendar.entity";
import { SlaCalendarModelClass } from "./model/sla.calendar.model";
import { SLACalendarInterface } from "src/common/interface/slaCalendar.interface";


@Injectable()
export class SlaCalendarRepository extends SlaCalendarModelClass implements SLACalendarInterface<SlaCalendar>  {

  constructor(
    protected readonly ogmService: OgmService,
  ) {super(ogmService);
     }

}

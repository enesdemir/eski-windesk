import * as moment from 'moment';

export abstract class BaseDateObject {

  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);

}

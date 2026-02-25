import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseObject {
 
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;
  canDelete = true;
  canDisplay = true;
  createdAt: string = moment().toISOString(true);
  updatedAt: string = moment().toISOString(true);
  createdAtDate: string = moment().format('YYYY-MM-DD');
  updatedAtDate: string = moment().format('YYYY-MM-DD');
  trId?: string = 'tr_' + generateUuid();
}

function generateUuid() {
  return uuidv4();
}

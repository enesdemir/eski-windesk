import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export class BaseDmnObject {
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;
  canDelete = true;
  canDisplay = true;
  createdAt: string = moment().toISOString(true);
  updatedAt: string = moment().toISOString(true);
  trId?: string = 'tr_' + generateUuid();
}

function generateUuid() {
  return uuidv4();
}

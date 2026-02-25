import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseGraphObject {
  key: string = generateUuid();
  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);
  //description = '';
  isActive = true;
  canDisplay: boolean = true;
  isDeleted = false;
  canDelete = true;
  //name: string;
  //tag: string[] = [];
  //formTypeId: string;
}

function generateUuid() {
  return uuidv4();
}

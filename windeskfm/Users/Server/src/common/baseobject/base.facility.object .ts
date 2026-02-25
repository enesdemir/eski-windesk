import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export class BaseFacilityObject {
  key: string = generateUuid();
  createdAt = moment().toISOString(true); 
  updatedAt = moment().toISOString(true);
  isActive = true;
  isDeleted = false;
  canDelete = true;
  canDisplay = true;
 
}

function generateUuid() {
  return uuidv4();
}
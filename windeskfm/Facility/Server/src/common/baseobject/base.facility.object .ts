import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export class BaseFacilityObject {
  key: string = generateUuid();
  createdBy: string = 'atamer.atalay@signumtte.com'; //kullanıcı session dan alınacak 
  createdAt = moment().toISOString(true); 
  isActive = true;
  isDeleted = false;
  canDelete = true;
  canDisplay = true;
 
}

function generateUuid() {
  return uuidv4();
}
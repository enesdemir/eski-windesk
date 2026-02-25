import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseOfVirtualNode {
  key: string = generateUuid();
  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);
  canDelete = true;
  isDeleted = false;
  isCanceled = false; 
}

export function generateUuid() {
  return uuidv4();
}

export abstract class BaseOfVirtualNodeOgm {
  key: string = generateUuid();
  canDelete = true;
  isDeleted = false;
  isCanceled = false; 
}
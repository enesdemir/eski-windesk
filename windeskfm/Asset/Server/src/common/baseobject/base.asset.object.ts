import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseAssetObject {
  key: string = generateUuid();
  createdAt = moment().toISOString(true);
  updatedOn = moment().toISOString(true);
  isActive = true;
  isDeleted = false;
  canDelete = true;

  tag: string[] = [];
  externalSystem: string = '';
  externalObject: string = '';
  externalIdentifier: string = '';
}

function generateUuid() {
  return uuidv4();
}

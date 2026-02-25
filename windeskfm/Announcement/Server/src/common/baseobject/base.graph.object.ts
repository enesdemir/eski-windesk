import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseGraphObject {
  key: string = generateUuid();
  createdAt = moment().toISOString(true)
  updatedAt = moment().toISOString(true)
  description = '';
  isActive = true;
  canDisplay: boolean = true;
  isDeleted = false;
  isCanceled = false;
  canDelete = true;
  name: string;
  tag: string[] = [];
  transactionId:string= generateUuid();

}

function generateUuid() {
  return uuidv4();
}

import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseTaskObject {
  owner = 'user1'; //keycloak dan alınacak <username>
  key: string = generateUuid();
  isActive = true;
  isDeleted = false;
  canDelete = true;
  canDisplay = true;
  createdAt = moment().toISOString(true);
  updatedAt = moment().toISOString(true);
  createdAtDate: string = moment().format('YYYY-MM-DD');
  updatedAtDate: string = moment().format('YYYY-MM-DD');
  trId?: string = 'tr_' + generateUuid();
}

function generateUuid() {
  return uuidv4();
}

export class DocumentEntity extends BaseTaskObject {
    url: string;
    name: string;
    main:boolean = false;
  }
  
import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseUserObject {
    owner: string = 'user1'   //keycloak dan alınacak <username>
    key: string = generateUuid();
    createdAt = moment().toISOString(true);
    updatedAt = moment().toISOString(true);
    isActive = true;
    isDeleted = false;
    canDelete = true;
    canDisplay:boolean= true;
    tag: string[] = [];
    description: string; 
    
  }
  
  function generateUuid() {
    return uuidv4();
  }
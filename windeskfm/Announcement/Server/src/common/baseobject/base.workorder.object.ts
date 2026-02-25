import * as moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseWorkOrderObject {
    owner: string = 'user1'   //keycloak dan alınacak <username>
    key: string = generateUuid();
    createdBy: string = '1918'; //sessiondaki contactda bulunan user alınacak?? 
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
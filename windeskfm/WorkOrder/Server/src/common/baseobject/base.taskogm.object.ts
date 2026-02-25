import { v4 as uuidv4 } from 'uuid';
export abstract class BaseTaskOgmObject {
    

    isActive = true;
    isDeleted = false;  isCanceled = false; 
    canDelete = true;
    canDisplay = true;
    key: string = generateUuid();
    trId?: string = 'tr_' + generateUuid();
   
}
function generateUuid() {
    return uuidv4()
    ;
  }

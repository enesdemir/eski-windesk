import { BodyModifier } from '../generic.body.interceptor';

function deletePropertiesByNameFromObject(obj: any) {
  
  if (typeof obj === "object" && obj !== null) {

    if (Array.isArray(obj)) {
      obj.forEach((item) => {
        deletePropertiesByNameFromObject(item)
      }) 
    } else {
       const {update_timestamp, create_timestamp, ...data} = obj;
       obj = data;
    }
  }
  
}
export class DeleteTimeStampsModifier implements BodyModifier {
  modify(body: any): any {
    deletePropertiesByNameFromObject(body)
    return body;
  }
}

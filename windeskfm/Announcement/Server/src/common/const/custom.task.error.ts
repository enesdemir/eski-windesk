import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomWareHouseError } from "./custom.error.enum";
import { CustomTaskError } from "./custom.task.enum";
import { I18NEnums } from "./i18n.enum";


export function there_is_no_task(){
    throw new HttpException({ key: I18NEnums.TASK_NOT_FOUND,code:CustomTaskError.TASK_NOT_FOUND }, HttpStatus.NOT_FOUND);
}

export function there_is_no_task_object() {
    return {
      message: 'error',
      code: CustomTaskError.TASK_NOT_FOUND
    };
  }


  export function there_is_no_dmn(){
    throw new HttpException({ key: I18NEnums.DMN_NOT_FOUND,code:CustomTaskError.DMN_NOT_FOUND }, HttpStatus.NOT_FOUND);
}

export function there_is_no_dmn_object() {
    return {
      message: 'error',
      code: CustomTaskError.DMN_NOT_FOUND
    };
  }
  export function WAREHOUSE_INSUFFICENT_MATERIAL_ERROR() {
    throw new HttpException(
      {
    
        key: I18NEnums.WAREHOUSE_INSUFFICIENT_MATERIAL,
        code: CustomWareHouseError.WAREHOUSE_INSUFFICIENT_MATERIAL,
      },
      HttpStatus.BAD_REQUEST,
    );
    } 

export function NODE_NOT_FOUND_IN_REALM(name) {
      throw new HttpException(
        {
      
          key: I18NEnums.NODE_NOT_FOUND_IN_REALM,
          args: {name:name},
          code: CustomWareHouseError.NODE_NOT_FOUND_IN_REALM,
        },
        HttpStatus.NOT_FOUND,
      );
      }   
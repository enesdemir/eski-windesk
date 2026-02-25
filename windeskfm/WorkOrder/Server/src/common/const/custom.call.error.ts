import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomCallError } from "./custom.call.enum";
import { I18NEnums } from "./i18n.enum";


export function there_is_no_call(){
    throw new HttpException({ key: I18NEnums.CALL_NOT_FOUND,code:CustomCallError.CALL_NOT_FOUND }, HttpStatus.NOT_FOUND);
}

export function there_is_no_call_object() {
    return {
      message: 'error',
      code: CustomCallError.CALL_NOT_FOUND
    };
  }


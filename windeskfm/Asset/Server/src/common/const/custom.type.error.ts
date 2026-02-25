import { HttpException, HttpStatus } from "@nestjs/common";
import { I18NEnums } from "./i18n.enum";
import { CustomTypeError } from "./custom.type.enum";



export function there_is_no_type(){
    throw new HttpException({ key: I18NEnums.TYPE_NOT_FOUND,code:CustomTypeError.TYPE_NOT_FOUND }, HttpStatus.NOT_FOUND);
}

export function there_is_no_type_objectV2() {
    return {
      message: 'error',
      code: CustomTypeError.TYPE_NOT_FOUND
    };
  }

import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomWorkSpaceError } from "./custom.workSpace.enum";
import { I18NEnums } from "./i18n.enum";


export function there_is_no_workSpace(){
    throw new HttpException({ key: I18NEnums.WORKSPACE_NOT_FOUND,code:CustomWorkSpaceError.WORKSPACE_NOT_FOUND }, HttpStatus.BAD_REQUEST);
}

export function there_is_no_workSpace_object() {
    return {
      message: 'error',
      code: CustomWorkSpaceError.WORKSPACE_NOT_FOUND
    };
  }

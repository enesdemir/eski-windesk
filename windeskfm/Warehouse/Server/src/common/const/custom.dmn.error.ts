import { HttpException, HttpStatus } from "@nestjs/common";

import { I18NEnums } from "./i18n.enum";
import { CustomDMNError } from "./custom.dmn.enum";


export function workSpace_not_found(){
    throw new HttpException({ key: I18NEnums.WORKSPACE_NOT_FOUND_FROM_DMN, code:CustomDMNError.WORKSPACE_NOT_FOUND_FROM_DMN }, HttpStatus.BAD_REQUEST);
}
export function workFlow_not_found(){
  throw new HttpException({ key: I18NEnums.WORKFLOW_NOT_FOUND_FROM_DMN, code:CustomDMNError.WORKFLOW_NOT_FOUND_FROM_DMN }, HttpStatus.BAD_REQUEST);
}
export function sla_not_found(){
  throw new HttpException({ key: I18NEnums.SLA_NOT_FOUND_FROM_DMN, code:CustomDMNError.SLA_NOT_FOUND_FROM_DMN }, HttpStatus.BAD_REQUEST);
}


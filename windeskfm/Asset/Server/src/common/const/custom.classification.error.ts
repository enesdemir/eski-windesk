import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomClassificationError } from "./custom.classification.enum";
import { I18NEnums } from "./i18n.enum";


  export function classification_import_error() {
    throw new HttpException({ key: I18NEnums.CLASSIFICATION_IMPORT_ERROR,code:CustomClassificationError.CLASSIFICATION_IMPORT_ERROR }, HttpStatus.BAD_REQUEST);
  }

  export function classification_already_exist() {
    throw new HttpException({ key: I18NEnums.CLASSIFICATION_ALREADY_EXIST ,code:CustomClassificationError.CLASSIFICATION_ALREADY_EXIST}, HttpStatus.BAD_REQUEST);
  }

  export function type_already_exists(name,currentRow) {
    throw new HttpException({ key: I18NEnums.TYPE_ALREADY_EXISTS ,code:CustomClassificationError.TYPE_ALREADY_EXISTS,args:{name,currentRow}}, HttpStatus.BAD_REQUEST);
  }
  export function component_already_exists(name,currentRow) {
    throw new HttpException({ key: I18NEnums.COMPONENT_ALREADY_EXISTS ,code:CustomClassificationError.COMPONENT_ALREADY_EXISTS,args:{name,currentRow}}, HttpStatus.BAD_REQUEST);
  }
  export function component_already_exists_inside_a_system(name) {
    throw new HttpException({ key: I18NEnums.COMPONENT_ALREADY_EXIST_INSIDE_A_SYSTEM ,code:CustomClassificationError.COMPONENT_ALREADY_EXIST_INSIDE_A_SYSTEM,args:{name}}, HttpStatus.BAD_REQUEST);
  }
  export function there_are_no_system_or_component_or_both(name) {
    throw new HttpException({ key: I18NEnums.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_BOTH ,code:CustomClassificationError.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_BOTH,args:{name}}, HttpStatus.BAD_REQUEST);
  }
  export function there_are_no_system_or_component_or_type_for_excel() {
    throw new HttpException({ key: I18NEnums.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_TYPE_FOR_EXCEL ,code:CustomClassificationError.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_TYPE_FOR_EXCEL}, HttpStatus.BAD_REQUEST);
  }
  export function block_already_exists(name) {
    throw new HttpException({ key: I18NEnums.BLOCK_ALREADY_EXIST ,code:CustomClassificationError.BLOCK_ALREADY_EXIST,args:{name}}, HttpStatus.BAD_REQUEST);
  }

  export function there_are_no_type_or_component_or_type_id_is_wrong(name) {
    throw new HttpException({ key: I18NEnums.THERE_ARE_NO_TYPE_OR_COMPONENT_OR_TYPE_ID_IS_WRONG ,code:CustomClassificationError.THERE_ARE_NO_TYPE_OR_COMPONENT_OR_TYPE_ID_IS_WRONG,args:{name}}, HttpStatus.BAD_REQUEST);
  }

  export function there_are_no_type_or_component_or_type_id_is_wrong_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.THERE_ARE_NO_TYPE_OR_COMPONENT_OR_TYPE_ID_IS_WRONG,
      name
    };
  }
  export function there_are_no_system_or_component_or_both_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.THERE_ARE_NO_SYSTEM_OR_COMPONENT_OR_BOTH,
      name
    };
  }
  export function component_already_exists_inside_a_system_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.COMPONENT_ALREADY_EXIST_INSIDE_A_SYSTEM,
      name
    };
  }

  export function component_already_exists_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.COMPONENT_ALREADY_EXISTS,
      name
    };
  }

  export function type_already_exists_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.TYPE_ALREADY_EXISTS,
      name
    };
  }
  export function there_is_no_type_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.THERE_IS_NO_TYPE,
      name
    };
  }

  export function classification_import_error_object() {
    return {
      message: 'error',
      code: CustomClassificationError.CLASSIFICATION_IMPORT_ERROR,
    };
  }

  export function classification_already_exist_object() {
    return {
      message: 'error',
      code: CustomClassificationError.CLASSIFICATION_ALREADY_EXIST,
    };
  }
  export function block_already_exists_object(name) {
    return {
      message: 'error',
      code: CustomClassificationError.BLOCK_ALREADY_EXIST,
      name
    };
  }

  export function default_error() {
    throw new HttpException({ key: I18NEnums.DEFAULT_ERROR,code:CustomClassificationError.DEFAULT_ERROR}, HttpStatus.BAD_REQUEST);
  }
import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomSupportError } from './custom.support.enum';
import { I18NEnums } from './i18n.enum';

export function SUPPORT_MAIN_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.SUPPORT_MAIN_NODE_NOT_FOUND,
      code: CustomSupportError.SUPPORT_MAIN_NODE_NOT_FOUND,
    },
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}

export function WORKSPACE_SUPPORT_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_SUPPORT_NODE_NOT_FOUND,
      code: CustomSupportError.WORKSPACE_SUPPORT_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function WORKSPACE_SUPPORT_PREVIEW_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_SUPPORT_PREVIEW_NODE_NOT_FOUND,
      code: CustomSupportError.WORKSPACE_SUPPORT_PREVIEW_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function WORKSPACE_SUPPORT_CHECKS_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_SUPPORT_CHECKS_NODE_NOT_FOUND,
      code: CustomSupportError.WORKSPACE_SUPPORT_CHECKS_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}


export function SUPPORT_TASK_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.SUPPORT_TASK_NODE_NOT_FOUND,
      code: CustomSupportError.SUPPORT_TASK_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function NODE_NOTE_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOTE_FOUND,
      code: CustomSupportError.NODE_NOTE_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function ALREADY_EXIST() {
  throw new HttpException(
    {
      key: I18NEnums.ALREADY_EXIST,
      code: CustomSupportError.ALREADY_EXIST,
    },
    HttpStatus.BAD_REQUEST,
  );
}

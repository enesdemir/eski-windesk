import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomMaintenanceError } from './custom.maintenance.enum';
import { I18NEnums } from './i18n.enum';

export function MAINTENANCE_MAIN_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.MAINTENANCE_MAIN_NODE_NOT_FOUND,
      code: CustomMaintenanceError.MAINTENANCE_MAIN_NODE_NOT_FOUND,
    },
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}

export function WORKSPACE_MAINTENANCE_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_MAINTENANCE_NODE_NOT_FOUND,
      code: CustomMaintenanceError.WORKSPACE_MAINTENANCE_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function WORKSPACE_MAINTENANCE_PREVIEW_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_MAINTENANCE_PREVIEW_NODE_NOT_FOUND,
      code: CustomMaintenanceError.WORKSPACE_MAINTENANCE_PREVIEW_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function WORKSPACE_MAINTENANCE_CHECKS_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.WORKSPACE_MAINTENANCE_CHECKS_NODE_NOT_FOUND,
      code: CustomMaintenanceError.WORKSPACE_MAINTENANCE_CHECKS_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}


export function MAINTENANCE_TASK_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.MAINTENANCE_TASK_NODE_NOT_FOUND,
      code: CustomMaintenanceError.MAINTENANCE_TASK_NODE_NOT_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function NODE_NOTE_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOTE_FOUND,
      code: CustomMaintenanceError.NODE_NOTE_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}

export function ALREADY_EXIST() {
  throw new HttpException(
    {
      key: I18NEnums.ALREADY_EXIST,
      code: CustomMaintenanceError.ALREADY_EXIST,
    },
    HttpStatus.BAD_REQUEST,
  );
}

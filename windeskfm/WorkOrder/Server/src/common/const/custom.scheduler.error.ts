import { HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from './i18n.enum';
import { CustomSchedulerError } from './custom.scheduler.enum';

export function SCHEDULES_MAIN_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.SCHEDULES_MAIN_NODE_NOT_FOUND,
      code: CustomSchedulerError.SCHEDULES_MAIN_NODE_NOT_FOUND,
    },
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}

export function ROOT_NODES_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.ROOM_NOT_FOUND,
      code: CustomSchedulerError.ROOM_NOT_FOUND,
    },
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}


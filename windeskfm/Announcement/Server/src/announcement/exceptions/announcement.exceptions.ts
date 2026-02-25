import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomAnnouncementError, CustomSchedulerError } from 'src/common/const/custom.error.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';

export function NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOTE_FOUND,
      code: CustomAnnouncementError.NODE_NOT_FOUND,
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function UNHANDLED_OPERATION() {
  throw new HttpException(
    {
      key: I18NEnums.UNHANDLED_OPERATION,
      code: CustomAnnouncementError.UNHANDLED_OPERATION,
    },
    HttpStatus.BAD_REQUEST,
  );
}

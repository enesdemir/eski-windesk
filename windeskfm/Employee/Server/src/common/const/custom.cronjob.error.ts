import { HttpException, HttpStatus } from '@nestjs/common';
import { I18NEnums } from './i18n.enum';
import { CustomCronjobError } from './custom.cronjob.enum';

export function CRONJOBS_MAIN_NODE_NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.CRONJOBS_MAIN_NODE_NOT_FOUND,
      code: CustomCronjobError.CRONJOBS_MAIN_NODE_NOT_FOUND,
    },
    HttpStatus.INTERNAL_SERVER_ERROR,
  );
}

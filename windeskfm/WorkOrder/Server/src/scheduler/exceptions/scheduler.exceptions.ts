import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomSchedulerError } from 'src/common/const/custom.error.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';

export function NO_OCCURRENCE_DATES_CAN_BE_GENERATED() {
  throw new HttpException(
    {
      key: I18NEnums.NO_OCCURRENCE_DATES_CAN_BE_GENERATED,
      code: CustomSchedulerError.NO_OCCURRENCE_DATES_CAN_BE_GENERATED,
    },
    HttpStatus.BAD_REQUEST,
  );
}

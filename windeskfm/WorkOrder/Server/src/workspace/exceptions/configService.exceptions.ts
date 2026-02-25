import { HttpException, HttpStatus } from '@nestjs/common';
import {   CustomWorkOrderError } from 'src/common/const/custom.error.enum';

import { I18NEnums } from 'src/common/const/i18n.enum';

export function NOT_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOTE_FOUND,
      code: CustomWorkOrderError.NODE_NOT_FOUND,
    },
    HttpStatus.BAD_REQUEST,
  );
}

export function NOT_UPLOADED_SUCCESFULLY() {
  throw new HttpException(
    {
      key: I18NEnums.NOT_UPLOADED_SUCCESFULLY,
      code: CustomWorkOrderError.NOT_UPLOADED_SUCCESFULLY,
    },
    HttpStatus.BAD_REQUEST,
  );
}


export function WRONG_FILE_TYPE() {
  throw new HttpException(
    {
      key: I18NEnums.WRONG_FILE_TYPE,
      code: CustomWorkOrderError.WRONG_FILE_TYPE,
    },
    HttpStatus.BAD_REQUEST,
  );
}

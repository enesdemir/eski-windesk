import { HttpException, HttpStatus } from '@nestjs/common';
import { CustomFileUploadError } from './custom.fileUpload.enum';
import { I18NEnums } from './i18n.enum';




export function NODE_NOTE_FOUND() {
  throw new HttpException(
    {
      key: I18NEnums.NODE_NOTE_FOUND,
      code: CustomFileUploadError.NODE_NOTE_FOUND,
    },
    HttpStatus.NOT_FOUND,
  );
}




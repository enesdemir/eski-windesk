import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export class MultipleUploadDto {
  @ApiProperty({
    isArray: true,
    type: 'string',
    format: 'binary',
    required: true,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  files: Express.Multer.File[];

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  realmName: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  folderName: string;
}

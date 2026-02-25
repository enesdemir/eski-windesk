import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';
import { IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, i18nValidationMessageEnum } from '@signumtte/ifmcommon/dist';

export class NodeDataObject {
  id: number;

  labels: string;

  key: string;
}

export class FileUploadDtoV2 {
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
  id: number;

  @ApiProperty()
  @ApiProperty({
    isArray: true,
    type: 'string',
    required: true,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  labels: string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  key: string;
}

export class RemoveImage {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsArray()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  labels: string[];
}

export class FilesDeleteDto {
  @ApiProperty({
    isArray: true,
    type: RemoveImage,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RemoveImage)
  idLabel: RemoveImage[];

  @ApiProperty({
    isArray: true,
    type: RemoveImage,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RemoveImage)
  mainNode: RemoveImage[];
}

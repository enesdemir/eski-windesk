import { ApiProperty } from "@nestjs/swagger";
import { IsArray, ValidateNested } from "class-validator";
import { Type } from 'class-transformer';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';

export class NodeDataObject {
    uid: string;
    labels: string;
    key: string;
}

export class FileUploadDto {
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
    uid: string;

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
    uid: string;
  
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
  

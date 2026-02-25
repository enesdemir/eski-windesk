import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';


import { Type } from 'class-transformer';
import { IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, i18nValidationMessageEnum } from '@signumtte/ifmcommon/dist';


export class ImageObject {

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id: string;
  
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @ApiProperty()
    main: boolean;
  }

export class ImageGetDto {

    @ApiProperty({
      isArray: true,
      type: ImageObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => ImageObject)
    imageArray: ImageObject[];
  
  }
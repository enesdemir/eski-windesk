import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class SystemGetObject {

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id:string;

  }
  
  export class SystemGetDto {
    @ApiProperty({
      isArray: true,
      type: SystemGetObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => SystemGetObject)
    systemGetArray: SystemGetObject[];
  }


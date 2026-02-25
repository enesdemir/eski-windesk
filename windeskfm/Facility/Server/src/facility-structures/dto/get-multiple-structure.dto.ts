import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class StructureGetObject {

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id:string;

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    label:string;
  }
  
  export class StructureGetDto {
    @ApiProperty({
      isArray: true,
      type: StructureGetObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => StructureGetObject)
    structureGetArray: StructureGetObject[];
  }


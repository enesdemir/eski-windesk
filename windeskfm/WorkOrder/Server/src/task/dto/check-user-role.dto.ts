import { ApiProperty } from '@nestjs/swagger';
import { IsArray } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';


export class UserCheckDto {
    @ApiProperty()
    @IsArray({ always: true })
    roleNames: string[];

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    userId: string;

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    workSpaceId: string;
  }
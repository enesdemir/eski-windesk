import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length, Min } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export class CreateClassificationDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  code: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 1, 50)
  @IsOptional()
  key?: string;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsOptional()
  labels?: string[];

  @ApiProperty()
  @IsOptional()
  parentId?: string;

  @ApiProperty()
  @IsOptional()
  realm?: string;

  @ApiProperty()
  @IsOptional()
  isRoot?: boolean;

  @ApiProperty()
  @IsOptional()
  sortID: number;

  @ApiProperty()
  @IsOptional()
  defaultRoles?: string[];
}

import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

export class LazyLoadingByKeyDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  key: string;

  @ApiProperty()
  @IsOptional()
  leafType: string;

  @ApiProperty()
  @IsOptional()
  rootLabels: string[];

  @ApiProperty()
  @IsOptional()
  childrenLabels: string[];
}

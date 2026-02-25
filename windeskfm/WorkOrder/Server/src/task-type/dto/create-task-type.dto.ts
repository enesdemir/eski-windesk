import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsStringWithI18nMessage, i18nValidationMessageEnum } from '@signumtte/ifmcommon/dist';

export class CreateTaskTypeDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsOptional()
  propertyIds: any[];
}

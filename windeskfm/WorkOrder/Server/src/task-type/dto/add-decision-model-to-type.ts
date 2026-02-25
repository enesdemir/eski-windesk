import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsStringWithI18nMessage, i18nValidationMessageEnum } from '@signumtte/ifmcommon/dist';

export class AddDecisionModelToTaskTypeDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  typeId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  decisionModelId: string;
}

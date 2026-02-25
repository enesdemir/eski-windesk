import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { SatStatus } from 'src/common/const/sat.status.enum';
export class CreateReturnHeadersDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  status: string = SatStatus.NEW;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  returnReason: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workOrderNo: string;

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

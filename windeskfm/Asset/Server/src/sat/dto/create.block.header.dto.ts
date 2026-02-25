import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { SatStatus } from 'src/common/const/sat.status.enum';
export class CreateBlockHeadersDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  status: string = SatStatus.NEW;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  orderType: string;

  @ApiProperty()
  @IsOptional()
  requesting: string;

  @ApiProperty()
  @IsOptional()
  requesterName: string;

  @ApiProperty()
  @IsOptional()
  description: string;

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

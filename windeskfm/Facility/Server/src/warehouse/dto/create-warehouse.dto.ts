import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { WareHouseEnum } from 'src/common/const/warehouse.enum';
import * as moment from 'moment';

export class TimeDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  startHour: any;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  endHour: any;
}
export class CreateWareHouseDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsOptional()
  structureType?: string = 'WareHouse';

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsOptional()
  height?: number;

  @ApiProperty()
  @IsOptional()
  width?: number;

  @ApiProperty()
  @IsOptional()
  length?: number;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  wareHouseCode: string;

  @ApiProperty({ enum: WareHouseEnum })
  @IsEnum(WareHouseEnum)
  type: WareHouseEnum;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  userReferenceId: string;

  @ApiProperty()
  @IsOptional()
  trId?: string = 'tr_' + generateUuid();

  // @ApiProperty()
  // @IsOptional()
  // workingTimes?:TimeDto

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  startHour: any | null;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  endHour: any | null;
}

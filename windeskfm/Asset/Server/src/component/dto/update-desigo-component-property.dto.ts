import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsUUID, Max, Min, ValidateNested } from 'class-validator';
import {
  i18nValidationMessageEnum,
  IsEnumWithI18nMessage,
  IsStringWithI18nMessage,
  LengthWithI18nMessage,
} from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import * as moment from 'moment';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { StructureType } from 'src/common/const/space.type.enum';
import { relationInfoDto } from 'src/common/commonDto/identifier.label.dto';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Type } from 'class-transformer';


export class UpdateDesigoComponentProperty {
  @ApiProperty()
  @IsNumber()
  id: number;

  @ApiProperty()
  @IsBoolean()
  isDesigoComponent: boolean;
}

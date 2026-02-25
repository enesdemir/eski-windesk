import {  ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, isNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { relationInfoDto } from 'src/common/commonDto/identifier.label.dto';
import { CreateSpareDto } from './create.spare.dto';


export class UpdateSpareDto extends PartialType(CreateSpareDto) {
  @IsOptional()
  updatedAt? = moment().toISOString(true);

  @IsOptional()
  trId?: string = 'tr_' + generateUuid();
}

export class UpdateSpareAmountDto{

  @ApiProperty()
  @IsNotEmpty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  structureType: string;
 
  @ApiProperty()
  @IsNotEmpty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  structure: relationInfoDto 
  
  @ApiProperty()
  @IsNotEmpty()
  count: number;
 
  @ApiProperty()
  @IsNotEmpty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  supplier: string;

  @ApiProperty()
  @IsNotEmpty()
  externalNode: boolean;
}

export class SpareMultipleUpdateDto{
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
  
  @ApiProperty()
  @Type(() => UpdateSpareDto)
  @ValidateNested({ each: true })
  newData:UpdateSpareDto;
}

export class SpareMultipleAmountUpdateDto{
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
  
  @ApiProperty()
  @IsArray({ always: true })
  labels:string[];

  @ApiProperty()
  @Type(() => UpdateSpareAmountDto)
  @ValidateNested({ each: true })
  newData:UpdateSpareAmountDto;
}


export class SpareUpdateDto {
  @ApiProperty({
    isArray: true,
    type: SpareMultipleUpdateDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SpareMultipleUpdateDto)
  updateSpareArr: SpareMultipleUpdateDto[];
}

export class SpareAmountUpdateDto {
  @ApiProperty({
    isArray: true,
    type: SpareMultipleAmountUpdateDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SpareMultipleAmountUpdateDto)
  updateSpareArr: SpareMultipleAmountUpdateDto[];
}
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNumber, IsOptional, Min, ValidateNested } from 'class-validator';
import {
  i18nValidationMessageEnum,
  IsEnumWithI18nMessage,
  IsStringWithI18nMessage,
  LengthWithI18nMessage,
} from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { relationInfoDto } from 'src/common/commonDto/identifier.label.dto';
import { StructureType } from 'src/common/const/space.type.enum';

export class CreateSpareDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @Type(() => relationInfoDto)
  @ValidateNested({ each: true })
  //@IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  structure: relationInfoDto;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsEnumWithI18nMessage(StructureType, i18nValidationMessageEnum.IS_ENUM)
  structureType: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  creatorId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  category: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  supplier: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  parentId: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  setNumber: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  partNumber: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  tagNumber: string;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsOptional()
  documents: string;

  @ApiProperty()
  @IsOptional()
  images: string;

  @ApiProperty()
  @IsOptional()
  externalNode = false;

  // @ApiProperty()
  // @IsOptional()
  // measurementUnit: string = 'ST';

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

export class otherNodesObjProps {
  @ApiProperty()
  @IsOptional()
  labels: string[];
  @ApiProperty()
  @IsOptional()
  filters: object;
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  relationName: string;
}


export class CreateSpareDtoArr  {
  @ApiProperty({
  isArray: true,
  type: CreateSpareDto,
})
@IsOptional()
@ValidateNested({ each: true })
@IsArray({ always: true })
@Type(() => CreateSpareDto)
createSpareArr: CreateSpareDto[];
}

export class SpareGetObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}

export class SpareGetDto {
  @ApiProperty({
    isArray: true,
    type: SpareGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SpareGetObject)
  spareGetArray: SpareGetObject[];
}

export class SpareDeleteObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}

export class SpareDeleteDto {
  @ApiProperty({
    isArray: true,
    type: SpareDeleteObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SpareDeleteObject)
  spareDeleteArray: SpareDeleteObject[];
}


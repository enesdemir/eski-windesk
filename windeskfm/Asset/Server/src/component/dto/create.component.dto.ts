import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsUUID, Max, Min, ValidateNested } from 'class-validator';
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


class Structure extends IdentifierLabelDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  code: string;
}

export class CreateComponentDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  //@IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  structure: Structure;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsEnumWithI18nMessage(StructureType, i18nValidationMessageEnum.IS_ENUM)
  structureType: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  createdBy: string;

  // @ApiProperty()
  // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  // @IsUUID('4')
  // parentKey: string;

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
  serialNo: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  installationDate: string = moment().toISOString(true);

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  warrantyStartDate: string = moment().toISOString(true);

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  tagNumber: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  barCode: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 50)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  assetIdentifier: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  warrantyGuarantorParts: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsNumber()
  @Min(0)
  warrantyDurationParts: number;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  warrantyGuarantorLabor: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsNumber()
  @Min(0)
  warrantyDurationLabor: number;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  warrantyDurationUnit: string;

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
  trId: string = 'tr_' + generateUuid();

  @ApiProperty()
  @IsOptional()
  externalNode = false;

  @ApiProperty()
  @IsOptional()
  isDesigoComponent = false;
  
 @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 100)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  entegrasyonID: string;
}

export class CreateComponentDtoArray {
  @ApiProperty({
    isArray: true,
    type:CreateComponentDto
  })
  @Type(() => CreateComponentDto)
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  items: CreateComponentDto[];
}

export class ComponentGetObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}

export class ComponentGetObjectCode {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  code:string;
}

export class ComponentDeleteObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}
export class ComponentGetDto {
  @ApiProperty({
    isArray: true,
    type: ComponentGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ComponentGetObject)
  componentGetArray: ComponentGetObject[];
}

export class ComponentGetDtoCode {
  @ApiProperty({
    isArray: true,
    type: ComponentGetObjectCode,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ComponentGetObjectCode)
  componentGetArray: ComponentGetObjectCode[];
}

export class ComponentDeleteDto {
  @ApiProperty({
    isArray: true,
    type: String,
  })
  @IsOptional()
  // @ValidateNested({ each: true })
  @IsArray({ always: true }) 
  @Type(() => String)
  componentDeleteArray: string[];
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

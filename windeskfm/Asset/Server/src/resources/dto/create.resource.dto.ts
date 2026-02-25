import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber,IsArray, IsOptional, IsUUID, Max, Min, ValidateNested } from 'class-validator';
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

export class CreateResourceDto {
  @ApiProperty()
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
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  category: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  parentId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsEnumWithI18nMessage(StructureType, i18nValidationMessageEnum.IS_ENUM)
  structureType: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsOptional()
  documents?: string;

  @ApiProperty()
  @IsOptional()
  images?: string;

  @ApiProperty()
  @IsOptional()
  externalNode? = false;


  @ApiProperty()
  @IsOptional()
  measurementUnit?:string ='ADT' ;

  @ApiProperty()
  @IsOptional()
  trId?: string = 'tr_' + generateUuid();
}
export class CreateResourceDtoV2 {
  @ApiProperty()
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
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  category: string;

  // @ApiProperty()
  // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  // parentId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsEnumWithI18nMessage(StructureType, i18nValidationMessageEnum.IS_ENUM)
  structureType: string;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  count: number;

  @ApiProperty()
  @IsOptional()
  tag?: string[];

  @ApiProperty()
  @IsOptional()
  documents?: string;

  @ApiProperty()
  @IsOptional()
  images?: string;

  @ApiProperty()
  @IsOptional()
  externalNode? = false;


  @ApiProperty()
  @IsOptional()
  measurementUnit?:string ='ADT' ;

  @ApiProperty()
  @IsOptional()
  trId?: string = 'tr_' + generateUuid();

  @ApiProperty()
  @IsOptional()
  supplier?:string 

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  type:number 
}
export class CreateResourceDtoArray {
  @ApiProperty({
    isArray: true,
    type:CreateResourceDtoV2
  })
  @Type(() => CreateResourceDtoV2)
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  items: CreateResourceDtoV2[];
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



export class ResourceGetObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}

export class ResourceGetDto {
  @ApiProperty({
    isArray: true,
    type: ResourceGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ResourceGetObject)
  resourceGetArray: ResourceGetObject[];
}


export class ResourceDeleteObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
}

export class ResourceDeleteDto {
  @ApiProperty({
    isArray: true,
    type: ResourceDeleteObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ResourceDeleteObject)
  resourceDeleteArray: ResourceDeleteObject[];
}



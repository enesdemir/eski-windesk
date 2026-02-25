import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsString, IsOptional, Min, ValidateNested, IsBoolean, IsNumber } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export enum StructureType {
  FacilityStructure = 'FacilityStructure',
  Building = 'Building',
  Block = 'Block',
  Floor = 'Floor',
  Space = 'Space',
}

export class createStructureDto {
 
  @IsEnum(StructureType)
  @ApiProperty({
    description: 'structure type',
    enum: StructureType,
  })
  structureType: StructureType;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  code: string;

  //-----------------------------------------------------------
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  parentCode: string;

  @IsEnum(StructureType)
  @ApiProperty({
    description: 'parent type',
    enum: StructureType,
  })
  parentType: StructureType;
//-------------------------------------------------------------



  ////// for all structure type ////
  @ApiProperty()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  status?: string;
  /////////////////////////////////


/////// for only space type ///////
  @ApiProperty()
  @IsOptional()
  @IsString()
  architecturalCode?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  architecturalName?: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  canRented?: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  netArea?: number;

  ////////////////////////////////

}

export class CreateStructureDtoArr {
  @ApiProperty({
    isArray: true,
    type: createStructureDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => createStructureDto)
  createStructureDtoArr: createStructureDto[];
}

export class UpdateStructureDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  architecturalCode?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  architecturalName?: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  canRented?: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  netArea?: number;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  code?: string;

  @IsEnum(StructureType)
  @ApiProperty({
    description: 'description of the status property',
    enum: StructureType,
  })
  structureType?: StructureType;
}

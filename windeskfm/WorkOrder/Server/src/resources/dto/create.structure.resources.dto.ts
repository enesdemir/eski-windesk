import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';


export enum ResourcesOwnerEnum {
  WORKSPACE = 'WorkSpace',
  FOLDER = 'Folder',
  PROJECT = 'Project',
}

export enum StructureTypeEnum {
  STRUCTURE = 'FacilityStructure',
  WAREHOUSE = 'WareHouse'
}


export class StructureResourcesObject {

  @ApiProperty()
 
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  label: string;
}
 



export class CreateStructureResourcesArray {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceOwnerId: string;

  @IsEnum(ResourcesOwnerEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: ResourcesOwnerEnum
  })
 resourcesOwner: ResourcesOwnerEnum;


 @IsEnum(StructureTypeEnum)
 @ApiProperty({
   description: 'description of structure type',
   enum: StructureTypeEnum
 })
structureType: StructureTypeEnum;



  @ApiProperty({
    isArray: true,
    type: StructureResourcesObject,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => StructureResourcesObject)
  resourcesObjectArr: StructureResourcesObject[];
}


export class GetStructureResourcesDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  resourceOwnerId: string;

  @IsEnum(ResourcesOwnerEnum)
  @ApiProperty({
    description: 'description of the status property',
    enum: ResourcesOwnerEnum
  })
 resourcesOwner: ResourcesOwnerEnum;

 @IsEnum(StructureTypeEnum)
 @ApiProperty({
   description: 'description of structure type',
   enum: StructureTypeEnum
 })
structureType: StructureTypeEnum;


}


import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';


export enum ServiceTypeEnum {
  Belirli_Süreli = 'ServiceTypes1',
  Tek_Seferlik = 'ServiceTypes2',
  Parça_Başı = 'ServiceTypes3',
}

export class CreateServiceDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  category: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  purchaseGroupCode: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialGroupCode: string;


  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  unit: string;

  @IsEnum(ServiceTypeEnum)
   @ApiProperty({
     description: 'description of the type of service property',
     enum: ServiceTypeEnum
   })
 // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  serviceType: ServiceTypeEnum;

  @ApiProperty()
  @IsOptional()
  @LengthWithI18nMessage(i18nValidationMessageEnum.LENGTH, 0, 256)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description?: string;

  @ApiProperty()
  @IsOptional()
  tag?: string[];


  @ApiProperty()
  @IsOptional()
  externalNode: boolean = false;

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

export class TypeGetObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class TypeGetDto {
  @ApiProperty({
    isArray: true,
    type: TypeGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => TypeGetObject)
  typeGetArray: TypeGetObject[];
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional, Min, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { MaterialTypeEnum } from 'src/common/const/sat.enum';

export class CreateBlockMaterialObj {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ enum: MaterialTypeEnum })
  @IsEnum(MaterialTypeEnum)
  type: MaterialTypeEnum;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  materialId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsNumber()
  stock: number;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  type_code: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  storage: string;

  @ApiProperty()
  @IsOptional()
  description: string;
}

export class CreateBlockMaterialDto {
  @ApiProperty({
    isArray: true,
    type: CreateBlockMaterialObj,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => CreateBlockMaterialObj)
  createMaterialArr: CreateBlockMaterialObj[];

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

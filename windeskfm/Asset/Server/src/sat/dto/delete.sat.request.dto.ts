import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';

export class DeleteSatMaterialObj {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class DeleteSatRequestDto {
  @ApiProperty({
    isArray: true,
    type: DeleteSatMaterialObj,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => DeleteSatMaterialObj)
  deleteSatRequestArr: DeleteSatMaterialObj[];

  @ApiProperty()
  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

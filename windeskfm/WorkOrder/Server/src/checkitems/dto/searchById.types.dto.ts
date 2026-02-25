import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class SearchTypeByIdObject {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  id: number;
}

export class SearchByIdDto {
  @ApiProperty({
    isArray: true,
    type: SearchTypeByIdObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SearchTypeByIdObject)
  typeIdObjectArray: SearchTypeByIdObject[];
}

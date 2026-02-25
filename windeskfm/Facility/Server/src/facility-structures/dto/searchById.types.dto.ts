import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class SearchStructureByIdObject {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  id: number;
}

export class SearchByIdDto {
  @ApiProperty({
    isArray: true,
    type: SearchStructureByIdObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SearchStructureByIdObject)
  structureIdObjectArray: SearchStructureByIdObject[];
}

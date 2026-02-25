import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class SearchSystemByIdObject {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  id: number;

}


export class SearchSystemsByIdDto {
  @ApiProperty({
    isArray: true,
    type: SearchSystemByIdObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SearchSystemByIdObject)
  systemIdObjectArray: SearchSystemByIdObject[];
}

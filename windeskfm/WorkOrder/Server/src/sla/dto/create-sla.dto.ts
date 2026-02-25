import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';


/**
 * Create Task Dto
 */
export class CreateTaskDto {

   
    @ApiProperty({type: IdentifierLabelDto})
    @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
    @Type(() => IdentifierLabelDto)
    idLabel: IdentifierLabelDto;

    // @ApiProperty()
    // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    // name: string;

    // @ApiProperty()
    // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    // depended_on: string;

    // @ApiProperty()
    // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    // assignTo: any;

    // @ApiProperty()
    // @IsOptional()
    // depended_on: string;

    // @ApiProperty()
    // @IsOptional()
    // assignedTo: any;
}

export class FileUploadDto{
    @ApiProperty({
        isArray: true,
        type: 'string',
        format: 'binary',
        required: true,
      })
      @ValidateNested({ each: true })
      @IsArray({ always: true })
      files: Express.Multer.File[];
}

export class NodeDataObject {

    id:number;

    labels:string;

    key:string;
  }
  

export class FileUploadDtoV2{
  @ApiProperty({
    isArray: true,
    type: 'string',
    format: 'binary',
    required: true,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  files: Express.Multer.File[];


  @ApiProperty()
  id:number;

  @ApiProperty()
  @ApiProperty({
    isArray: true,
    type: 'string',
    required: true,
  })
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  labels:string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  key:string;

}
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional} from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';


export class YYSClassificationNameDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  VariableName: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  Value: string;

}

export class YYSAddClassificationDto {
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    ClassificationName: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    Id: string;

    // @ApiProperty()
    // @IsOptional()
    // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    // SubId?: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    Names: YYSClassificationNameDto[];

    @ApiProperty()
    @IsBoolean()
    isActive: boolean = true;


  }
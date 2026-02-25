import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';


export class FacilityPropsDto {
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    facilityId: string;
  
    
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    labels: string[];
  
}
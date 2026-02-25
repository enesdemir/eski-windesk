import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { SuperSet } from 'src/common/const/type.superSet.enum';


export class GetStoredInNodesDto{

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    wareHouseId: string;

    @ApiProperty({ enum: SuperSet })
    @IsEnum(SuperSet)
    filterLabel:SuperSet
}
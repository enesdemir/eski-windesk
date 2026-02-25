import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { LocalDateTime } from 'src/graphql/gql-types';


/**
 * Create WorkSpace Dto
 */
export class CreateProjectDto {
    
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    name: string;


    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsBoolean()
    isPublic: boolean;

   
    @ApiProperty()
    @IsOptional()
    tag: string[];

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    idLabel: IdentifierLabelDto;
    
    @ApiProperty()
    @IsOptional()
    description: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    folderType: string;


    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    startDate: LocalDateTime;


    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    dueDate: LocalDateTime;

    
}
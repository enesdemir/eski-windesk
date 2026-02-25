import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { CreateFileDto } from 'src/common/commonDto/create.file.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

/**
 * Create WorkSpace Dto
 */
export class CreateDocumentDto  extends PartialType(CreateFileDto) {
    
    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    name: string;

    // @ApiProperty()
    // @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    // url: string;
   
    @ApiProperty()
    @IsOptional()
    tag?: string[];

    @ApiProperty()
    @IsOptional()
    description: string;

}

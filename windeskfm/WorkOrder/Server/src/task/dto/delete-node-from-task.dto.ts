import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';


/**
 * Delete Effort
 */


class DeleteNodeFromTask {

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    rootId: string;

    @ApiProperty()
    @IsArray()
    rootLabel: string[];

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    variableName: string;

    @ApiProperty()
    @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    childId: string;

    @ApiProperty()
    @IsArray()
    childLabel: string[];

}

export class DeleteNodeFromTaskInputDto {
    @ApiProperty({
        isArray: true,
        type: DeleteNodeFromTask,
      })
      @IsOptional()
      @ValidateNested({ each: true })
      @IsArray({ always: true })
      @Type(() => DeleteNodeFromTask)
      deleteNodeFromTaskInput: DeleteNodeFromTask[];
}

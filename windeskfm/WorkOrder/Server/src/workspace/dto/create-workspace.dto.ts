import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsNotEmptyWithI18nMessage, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IdentifierDto } from 'src/common/commonDto/identifier.dto';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';

/**
 * Create WorkSpace Dto
 */
export enum WorkspaceCategory {
  MAINTENANCE = 'MAINTENANCE',
  SUPPORT = 'SUPPORT',
  HELP_DESK = 'HELP_DESK',
  END_USER = 'END_USER',
  HEALTHCARE_FACILITY = 'HEALTHCARE_FACILITY',
  CAMPUS = 'CAMPUS',
  WORKPLACE = 'WORKPLACE',
  RESIDANTAL_SITE = 'RESIDANTAL_SITE',
}
export class CreateWorkSpaceDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  nodeType: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  category: string;

  @ApiProperty()
  @IsOptional()
  tag: string[];

  @ApiProperty()
  @IsOptional()
  description: string;

  // @IsOptional()
  // @ValidateNested({ each: true })
  // @IsArray({ always: true })
  // @Type(() => IdentifierDto)
  // workflows: IdentifierDto[];

  @ApiProperty()
  @IsOptional()
  workflows: string[];

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  timezone?: string = 'GMT';
}
export class UserCreateObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}
export class UserCreateArrayDto {
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];
}
export class WorkSpaceWorkFlow {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workFlowId: string;
}

